import type { FileFormat } from "@/lib/fileTypes";

// Makes a bigger copy of a small file (SRCH-6). Each format has an official place for data that
// players and viewers skip, so the bigger file still opens normally.
export function enlarge(source: Uint8Array<ArrayBuffer>, format: FileFormat, targetBytes: number) {
  const extra = targetBytes - source.length;
  if (extra === 0) return source;
  if (extra < 8) throw new Error("The target size is too close to the original size");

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

    default:
      throw new Error(`Cannot enlarge ${format} files`);
  }
}
