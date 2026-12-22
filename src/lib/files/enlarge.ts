import type { FileFormat } from "@/lib/fileTypes";
import { enlargeOgg } from "./ogg";

/** A file can be made bigger by at least this many bytes, because the added part needs its own header. */
export const MIN_EXTRA_BYTES = 64;

// The checksum that PNG requires after each block.
const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, i) => {
  let crc = i;
  for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  return crc;
});

function pngChecksum(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ bytes[i]) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

// Makes a bigger copy of a small file (SRCH-6, CRT-4). Each format has an official place for data that
// players and viewers skip, so the bigger file still opens normally.
export function enlarge(source: Uint8Array<ArrayBuffer>, format: FileFormat, targetBytes: number) {
  const extra = targetBytes - source.length;
  if (extra === 0) return source;
  if (extra < MIN_EXTRA_BYTES) throw new Error("The target size is too close to the original size");

  const result = new Uint8Array(targetBytes);
  const view = new DataView(result.buffer);
  const writeText = (offset: number, text: string) =>
    [...text].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));

  switch (format) {
    case "mp4":
    case "mov":
      // A "free" box at the end: its size, its name, then empty space.
      result.set(source);
      view.setUint32(source.length, extra);
      writeText(source.length + 4, "free");
      return result;

    case "wav":
      // A "JUNK" chunk at the end. The header at the start keeps the total size, so update it too.
      result.set(source);
      writeText(source.length, "JUNK");
      view.setUint32(source.length + 4, extra - 8, true);
      view.setUint32(4, targetBytes - 8, true);
      return result;

    case "jpg": {
      // Comment blocks after the first header block. One comment holds at most 65,537 bytes.
      const headerEnd = 4 + ((source[4] << 8) | source[5]);
      result.set(source.subarray(0, headerEnd));
      result.set(source.subarray(headerEnd), headerEnd + extra);
      let offset = headerEnd;
      let left = extra;
      while (left > 0) {
        let block = Math.min(left, 65537);
        // A comment needs at least 4 bytes, so never leave a smaller piece for the last one.
        if (left - block > 0 && left - block < 4) block -= 4;
        view.setUint16(offset, 0xfffe);
        view.setUint16(offset + 2, block - 2);
        offset += block;
        left -= block;
      }
      return result;
    }

    case "png": {
      // Blocks of a private type before the last block ("IEND", 12 bytes). Up to 1 MB each,
      // because some programs refuse bigger blocks.
      const end = source.length - 12;
      result.set(source.subarray(0, end));
      result.set(source.subarray(end), end + extra);
      let offset = end;
      let left = extra;
      while (left > 0) {
        let block = Math.min(left, 1024 * 1024);
        // An empty block has 12 bytes, so never leave a smaller piece for the last one.
        if (left - block > 0 && left - block < 12) block -= 12;
        view.setUint32(offset, block - 12);
        writeText(offset + 4, "paDd");
        view.setUint32(offset + block - 4, pngChecksum(result.subarray(offset + 4, offset + block - 4)));
        offset += block;
        left -= block;
      }
      return result;
    }

    case "gif": {
      // A comment before the last byte: 2 bytes to open it, blocks of up to 256 bytes, a zero to close it.
      const end = source.length - 1;
      result.set(source.subarray(0, end));
      result[result.length - 1] = source[end];
      result.set([0x21, 0xfe], end);
      let offset = end + 2;
      let left = extra - 3;
      while (left > 0) {
        // A block needs at least 2 bytes, so never leave 1 for the last one.
        const block = left === 257 ? 255 : Math.min(left, 256);
        result[offset] = block - 1;
        offset += block;
        left -= block;
      }
      return result;
    }

    case "webm": {
      // A "Void" element at the end of the segment, which holds everything after the file header.
      const id = [0x18, 0x53, 0x80, 0x67];
      const segment = source.findIndex((_, i) => id.every((byte, j) => source[i + j] === byte));
      // ffmpeg writes the segment size as 8 bytes, the first of them is 1.
      if (segment < 0 || source[segment + 4] !== 1) throw new Error("Unexpected WebM structure");
      result.set(source);
      view.setUint32(segment + 8, source.length - (segment + 12) + extra);
      result.set([0xec, 1], source.length);
      view.setUint32(source.length + 5, extra - 9);
      return result;
    }

    case "mp3": {
      // Empty space in the ID3 tag, the place for the title and author at the start of the file.
      const hasTag = String.fromCharCode(...source.subarray(0, 3)) === "ID3";
      // The size of the tag is written with 7 bits in each of 4 bytes.
      const oldSize = hasTag ? source.subarray(6, 10).reduce((size, byte) => size * 128 + byte, 0) : 0;
      const tagEnd = hasTag ? 10 + oldSize : 0;
      const newSize = tagEnd + extra - 10;
      result.set(source.subarray(0, tagEnd));
      result.set(source.subarray(tagEnd), tagEnd + extra);
      if (!hasTag) result.set([0x49, 0x44, 0x33, 4, 0, 0]); // "ID3", version 2.4
      result.set([21, 14, 7, 0].map((shift) => (newSize >> shift) & 0x7f), 6);
      return result;
    }

    case "ogg":
      return enlargeOgg(source, targetBytes);
  }
}
