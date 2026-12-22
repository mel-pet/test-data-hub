// Makes an OGG file bigger by adding a long comment (OGG files keep the title and author in the same place,
// and players skip comments they do not know). An OGG file is a chain of pages. Each page has a number,
// a checksum and up to 255 pieces of data of up to 255 bytes, so the pages have to be built again.

const HEADER = 27; // bytes at the start of each page, before the list of its pieces
const PIECES = 255; // the most pieces a page can have, and the most bytes in a piece
const COMMENT_NAME = "PADDING=";

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, i) => {
  let crc = i << 24;
  for (let bit = 0; bit < 8; bit++) crc = crc & 0x80000000 ? (crc << 1) ^ 0x04c11db7 : crc << 1;
  return crc >>> 0;
});

function writeChecksum(page: Uint8Array) {
  page.fill(0, 22, 26); // the checksum itself counts as zeros
  let crc = 0;
  for (let i = 0; i < page.length; i++) crc = (crc << 8) ^ CRC_TABLE[((crc >>> 24) ^ page[i]) & 0xff];
  new DataView(page.buffer, page.byteOffset).setUint32(22, crc >>> 0, true);
}

function pageLength(file: Uint8Array, start: number) {
  const pieces = file[start + 26];
  let length = HEADER + pieces;
  for (let i = 0; i < pieces; i++) length += file[start + HEADER + i];
  return length;
}

// The last piece of a packet is always shorter than 255 bytes; that is how players find its end.
const pieceCount = (packetLength: number) => Math.floor(packetLength / PIECES) + 1;

export function enlargeOgg(source: Uint8Array<ArrayBuffer>, targetBytes: number) {
  // Page 1 says what is inside. The next pages hold two packets: the comments and the decoder settings.
  const firstEnd = pageLength(source, 0);
  const packets: number[][] = [[]];
  let audioStart = firstEnd;
  while (packets.length < 3) {
    let data = audioStart + HEADER + source[audioStart + 26];
    for (let i = 0; i < source[audioStart + 26]; i++) {
      const size = source[audioStart + HEADER + i];
      for (let j = 0; j < size; j++) packets.at(-1)!.push(source[data + j]);
      data += size;
      if (size < PIECES) packets.push([]);
    }
    audioStart += pageLength(source, audioStart);
  }
  const comments = Uint8Array.from(packets[0]);
  const settings = Uint8Array.from(packets[1]);

  // How long must the comment be to get exactly the target size? Its length also changes the number of
  // pieces and pages, so a few sizes cannot be reached. Then one more, almost empty, page is added.
  const available = targetBytes - firstEnd - (source.length - audioStart);
  const fixed = comments.length + 4 + COMMENT_NAME.length; // 4 bytes for the length of the new comment
  const piecesFor = (padding: number) => pieceCount(fixed + padding) + pieceCount(settings.length);
  const pagesFor = (padding: number, shortPages: number) =>
    shortPages + Math.ceil((piecesFor(padding) - shortPages) / PIECES);
  const sizeFor = (padding: number, shortPages: number) =>
    fixed + padding + settings.length + piecesFor(padding) + HEADER * pagesFor(padding, shortPages);

  let shortPages = 0;
  let padding = 0;
  for (; ; shortPages++) {
    padding = available;
    while (padding > 0 && sizeFor(padding, shortPages) > available) {
      padding -= sizeFor(padding, shortPages) - available;
    }
    while (sizeFor(padding, shortPages) < available) padding++;
    if (padding >= 0 && sizeFor(padding, shortPages) === available) break;
    if (shortPages === 3) throw new Error("The target size is too close to the original size");
  }

  // The comments: "\x03vorbis", the program's name, how many comments, the comments, and one closing byte.
  const commentLength = fixed + padding;
  const body = new Uint8Array(commentLength + settings.length);
  const bodyView = new DataView(body.buffer);
  body.set(comments.subarray(0, -1));
  const countAt = 11 + new DataView(comments.buffer).getUint32(7, true);
  bodyView.setUint32(countAt, bodyView.getUint32(countAt, true) + 1, true);
  const added = comments.length - 1;
  bodyView.setUint32(added, COMMENT_NAME.length + padding, true);
  body.set(new TextEncoder().encode(COMMENT_NAME), added + 4);
  body.fill(0x20, added + 4 + COMMENT_NAME.length, commentLength - 1); // spaces
  body[commentLength - 1] = 1;
  body.set(settings, commentLength);

  const result = new Uint8Array(targetBytes);
  const view = new DataView(result.buffer);
  result.set(source.subarray(0, firstEnd));

  const commentPieces = pieceCount(commentLength);
  const allPieces = piecesFor(padding);
  const sizeOfPiece = (i: number) => {
    if (i === commentPieces - 1) return commentLength % PIECES;
    if (i === allPieces - 1) return settings.length % PIECES;
    return PIECES;
  };

  let offset = firstEnd;
  let bodyOffset = 0;
  let pageNumber = 1;
  for (let piece = 0; piece < allPieces; pageNumber++) {
    const count = pageNumber <= shortPages ? 1 : Math.min(PIECES, allPieces - piece);
    let length = 0;
    for (let i = 0; i < count; i++) {
      const size = sizeOfPiece(piece + i);
      result[offset + HEADER + i] = size;
      length += size;
    }
    result.set(source.subarray(0, HEADER), offset); // the same start and stream id as page 1
    // 1 = this page continues a packet of the page before.
    result[offset + 5] = piece > 0 && piece !== commentPieces ? 1 : 0;
    // The time position: 0, or -1 if no packet ends on this page.
    const lastPiece = piece + count - 1;
    const endsPacket = (piece < commentPieces && lastPiece >= commentPieces - 1) || lastPiece === allPieces - 1;
    result.fill(endsPacket ? 0 : 0xff, offset + 6, offset + 14);
    view.setUint32(offset + 18, pageNumber, true);
    result[offset + 26] = count;
    result.set(body.subarray(bodyOffset, bodyOffset + length), offset + HEADER + count);
    const end = offset + HEADER + count + length;
    writeChecksum(result.subarray(offset, end));
    offset = end;
    bodyOffset += length;
    piece += count;
  }

  // The sound stays the same, only its pages get new numbers.
  result.set(source.subarray(audioStart), offset);
  while (offset < targetBytes) {
    const length = pageLength(result, offset);
    view.setUint32(offset + 18, pageNumber++, true);
    writeChecksum(result.subarray(offset, offset + length));
    offset += length;
  }
  return result;
}
