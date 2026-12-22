// Writes an animated GIF. Browsers can save a canvas as JPG or PNG, but not as GIF.

type Frame = { x: number; y: number; width: number; height: number; pixels: Uint8ClampedArray };

const FRAME_TIME = 12; // hundredths of a second

/** The first frame is the whole picture; the next ones can be only the part that changes. */
export function encodeGif(width: number, height: number, frames: Frame[]) {
  const toIndex = makePalette();
  const pictures = frames.map((frame) => compress(toIndex.convert(frame.pixels)));
  const word = (value: number) => [value & 0xff, value >> 8];

  const parts: Uint8Array<ArrayBuffer>[] = [];
  const add = (...bytes: number[]) => parts.push(Uint8Array.from(bytes));
  const addText = (text: string) => add(...[...text].map((char) => char.charCodeAt(0)));

  addText("GIF89a");
  add(...word(width), ...word(height), 0xf7, 0, 0); // 0xf7: a palette of 256 colors follows
  parts.push(toIndex.palette);
  add(0x21, 0xff, 11);
  addText("NETSCAPE2.0");
  add(3, 1, 0, 0, 0); // repeat forever
  frames.forEach((frame, i) => {
    add(0x21, 0xf9, 4, 4, ...word(FRAME_TIME), 0, 0); // how long to show it; keep it under the next one
    add(0x2c, ...word(frame.x), ...word(frame.y), ...word(frame.width), ...word(frame.height), 0);
    parts.push(pictures[i]);
  });
  add(0x3b);
  return parts;
}

// A GIF has at most 256 colors. Close shades are joined into one (32 levels of red, green and blue),
// and if there are still too many, the nearest color already in the palette is used.
function makePalette() {
  const palette = new Uint8Array(256 * 3);
  const known = new Int16Array(32 ** 3).fill(-1);
  let count = 0;

  function addColor(code: number) {
    const color = [code >> 10, (code >> 5) & 31, code & 31].map((level) => Math.round((level * 255) / 31));
    if (count < 256) {
      palette.set(color, count * 3);
      return count++;
    }
    let nearest = 0;
    let smallest = Infinity;
    for (let i = 0; i < 256; i++) {
      const distance = color.reduce((sum, value, c) => sum + (value - palette[i * 3 + c]) ** 2, 0);
      if (distance < smallest) [nearest, smallest] = [i, distance];
    }
    return nearest;
  }

  function convert(pixels: Uint8ClampedArray) {
    const result = new Uint8Array(pixels.length / 4);
    for (let i = 0; i < result.length; i++) {
      const code = ((pixels[i * 4] >> 3) << 10) | ((pixels[i * 4 + 1] >> 3) << 5) | (pixels[i * 4 + 2] >> 3);
      if (known[code] < 0) known[code] = addColor(code);
      result[i] = known[code];
    }
    return result;
  }

  return { palette, convert };
}

// LZW, the compression GIF uses: rows of pixels that were seen before are replaced with short codes.
function compress(pixels: Uint8Array) {
  const CLEAR = 256;
  const END = 257;
  const codes = new Uint16Array(4096 * 256); // code of (known row + next pixel), 0 = not seen yet
  let nextCode = END + 1;
  let codeSize = 9;

  let output = new Uint8Array(64 * 1024);
  output[0] = 8; // bits per pixel
  let length = 2; // [1] is the length of the first block
  let blockStart = 1;
  let buffer = 0;
  let bits = 0;

  function writeByte(byte: number) {
    if (length + 3 > output.length) {
      const bigger = new Uint8Array(output.length * 2);
      bigger.set(output);
      output = bigger;
    }
    output[length++] = byte;
    if (length - blockStart === 256) {
      output[blockStart] = 255;
      blockStart = length++;
    }
  }

  function write(code: number) {
    buffer |= code << bits;
    bits += codeSize;
    while (bits >= 8) {
      writeByte(buffer & 0xff);
      buffer >>>= 8;
      bits -= 8;
    }
  }

  write(CLEAR);
  let row = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const key = (row << 8) | pixels[i];
    if (codes[key]) {
      row = codes[key];
      continue;
    }
    write(row);
    if (nextCode === 4096) {
      write(CLEAR);
      codes.fill(0);
      nextCode = END + 1;
      codeSize = 9;
    } else {
      if (nextCode >= 1 << codeSize) codeSize++;
      codes[key] = nextCode++;
    }
    row = pixels[i];
  }
  write(row);
  write(END);
  if (bits > 0) writeByte(buffer);

  output[blockStart] = length - blockStart - 1;
  // An empty block ends the picture. If the last block is empty, it already does.
  if (output[blockStart] > 0) output[length++] = 0;
  return output.slice(0, length);
}
