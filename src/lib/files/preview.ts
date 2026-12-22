import type { FileKind } from "@/lib/fileTypes";

const MAX_SIDE = 320;
const TIMEOUT_MS = 10_000;

// Makes a small picture for the list (UPL-7): the image itself, or a frame of the video. With it,
// Search does not have to load the full files. Returns null if the browser cannot open the file.
export async function makePreview(file: Blob, kind: FileKind): Promise<Blob | null> {
  if (kind === "audio") return null;
  const url = URL.createObjectURL(file);
  try {
    return await withTimeout(kind === "image" ? drawImage(url) : drawVideoFrame(url));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function withTimeout<T>(work: Promise<T>) {
  return Promise.race([
    work,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Timeout")), TIMEOUT_MS)),
  ]);
}

async function drawImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return draw(image, image.naturalWidth, image.naturalHeight);
}

async function drawVideoFrame(url: string) {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  const happened = (event: string) =>
    new Promise<void>((resolve, reject) => {
      video.addEventListener(event, () => resolve(), { once: true });
      video.addEventListener("error", () => reject(video.error), { once: true });
    });

  const loaded = happened("loadeddata");
  video.src = url;
  await loaded;
  // The very first frame is often black, so take one a little later.
  const seeked = happened("seeked");
  video.currentTime = Number.isFinite(video.duration) ? Math.min(1, video.duration / 2) : 0.1;
  await seeked;
  return draw(video, video.videoWidth, video.videoHeight);
}

function draw(source: CanvasImageSource, width: number, height: number) {
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d")!;
  // JPG has no transparency, so transparent places get the lavender of the list (--lavender-100).
  context.fillStyle = "#ede7fa";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
}
