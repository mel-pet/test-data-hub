import { KIND_LABELS, MIME_TYPES, kindOf, type FileFormat } from "@/lib/fileTypes";
import { MB, TEST_FILES, type TestFile } from "./catalog";
import { enlarge, MIN_EXTRA_BYTES } from "./enlarge";
import { encodeGif } from "./gif";

// Makes files for the Create page (CRT-1..CRT-7), only in the browser.
// Images are drawn, videos and audio are the site's own small files; then they are enlarged to the asked size.

export const MAX_CREATE_BYTES = 50 * MB;
export const MAX_SIDE = 4096; // the biggest square picture that every phone can draw

export const SIZE_UNITS = { KB: 1024, MB } as const;
export type SizeUnit = keyof typeof SIZE_UNITS;

export type FileRequest = {
  format: FileFormat;
  size: number;
  unit: SizeUnit;
  /** Only for images. */
  width: number;
  height: number;
};

/** The picture itself is already heavier than the asked size. */
export class TooSmallError extends Error {
  constructor(public minBytes: number) {
    super("The asked size is too small");
  }
}

/** The site's own video or audio file of this type, which bigger ones are made from. */
const sourceOf = (format: FileFormat) => TEST_FILES.find((file) => file.format === format && !file.generated)!;

/** The smallest video or audio file that can be made. For images it depends on the width and height. */
export const minBytesOf = (format: FileFormat) =>
  kindOf(format) === "image" ? 0 : sourceOf(format).sizeBytes + MIN_EXTRA_BYTES;

// An even number, because some types (WAV) require it.
export const bytesOf = ({ size, unit }: FileRequest) => Math.round((size * SIZE_UNITS[unit]) / 2) * 2;

export function nameOf({ format, size, unit, width, height }: FileRequest) {
  const kind = kindOf(format);
  const dimensions = kind === "image" ? `-${width}x${height}` : "";
  return `${KIND_LABELS[kind].toLowerCase()}${dimensions}-${size}${unit.toLowerCase()}.${format}`;
}

export async function createFile(request: FileRequest): Promise<TestFile> {
  const { format } = request;
  const kind = kindOf(format);
  const targetBytes = bytesOf(request);

  const source =
    kind === "image" ? await drawImage(request, targetBytes - MIN_EXTRA_BYTES) : await loadFile(sourceOf(format).url);
  const minBytes = source.length + MIN_EXTRA_BYTES;
  if (source.length !== targetBytes && targetBytes < minBytes) throw new TooSmallError(minBytes);

  const content = enlarge(source, format, targetBytes);
  const url = URL.createObjectURL(new Blob([content], { type: MIME_TYPES[format] }));
  return {
    name: nameOf(request),
    kind,
    format,
    sizeBytes: content.length,
    url,
    preview: kind === "image" ? url : sourceOf(format).preview,
    created: true,
  };
}

async function loadFile(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Loading failed: ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

async function drawImage({ format, size, unit, width, height }: FileRequest, maxBytes: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: format === "gif" })!;
  const label = [`${width} × ${height}`, `${format.toUpperCase()} · ${size} ${unit}`];
  drawSky(context, label);

  if (format === "gif") return drawGif(context, label);

  const save = async (quality?: number) => {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, MIME_TYPES[format], quality));
    if (!blob) throw new Error("The browser could not save the picture");
    return new Uint8Array(await blob.arrayBuffer());
  };
  if (format === "png") return save();

  // A JPG can be made lighter by lowering its quality, if it does not fit the asked size.
  let picture = await save(0.9);
  for (const quality of [0.6, 0.3, 0.1]) {
    if (picture.length <= maxBytes) break;
    picture = await save(quality);
  }
  return picture;
}

// A sky with clouds, like the site itself, with the width, height, type and size written on it.
function drawSky(context: CanvasRenderingContext2D, label: string[]) {
  const { width, height } = context.canvas;
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#b39ddf");
  sky.addColorStop(1, "#cfe6fb");
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  const unit = Math.min(width, height) / 100;
  const drawCloud = (x: number, y: number, scale: number) => {
    context.fillStyle = "#f7f4fd";
    context.beginPath();
    for (const [dx, dy, radius] of [[-9, 0, 6], [0, -5, 9], [9, 0, 6]]) {
      const [cx, cy, r] = [x + dx * unit * scale, y + dy * unit * scale, radius * unit * scale];
      context.moveTo(cx + r, cy);
      context.arc(cx, cy, r, 0, Math.PI * 2);
    }
    context.rect(x - 9 * unit * scale, y - unit * scale, 18 * unit * scale, 7 * unit * scale);
    context.fill();
  };
  drawCloud(width * 0.2, height * 0.22, 1);
  drawCloud(width * 0.8, height * 0.18, 0.7);
  drawCloud(width * 0.85, height * 0.72, 1.1);
  drawCloud(width * 0.13, height * 0.73, 0.6);

  // On a very small picture the text could not be read.
  const fontSize = Math.floor(Math.min(height * 0.13, width * 0.1));
  if (fontSize < 6) return;
  context.fillStyle = "#2e1a52";
  context.textAlign = "center";
  context.textBaseline = "middle";
  label.forEach((line, i) => {
    context.font = `600 ${i === 0 ? fontSize : Math.round(fontSize * 0.7)}px Arial, sans-serif`;
    context.fillText(line, width / 2, height / 2 + (i - 0.5) * fontSize * 1.2);
  });
}

// A ball rolls along the bottom. Only the strip with the ball is saved again in each frame, so the GIF stays light.
function drawGif(context: CanvasRenderingContext2D, label: string[]) {
  const FRAMES = 12;
  const { width, height } = context.canvas;
  const ball = Math.max(1, Math.round(Math.min(width, height) * 0.12));
  const top = height - ball;

  const frames = Array.from({ length: FRAMES }, (_, i) => {
    if (i > 0) drawSky(context, label);
    context.fillStyle = "#4b2a86";
    context.beginPath();
    // There and back again.
    const position = 1 - Math.abs((i / FRAMES) * 2 - 1);
    context.arc(ball / 2 + position * (width - ball), top + ball / 2, ball / 2, 0, Math.PI * 2);
    context.fill();
    const y = i === 0 ? 0 : top;
    return { x: 0, y, width, height: height - y, pixels: context.getImageData(0, y, width, height - y).data };
  });

  const parts = encodeGif(width, height, frames);
  return new Blob(parts).arrayBuffer().then((buffer) => new Uint8Array(buffer));
}
