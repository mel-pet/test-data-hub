import { Upload } from "tus-js-client";
import { MIME_TYPES, type FileFormat } from "@/lib/fileTypes";
import { DEMO_EMAIL, DEMO_MAX_FILES } from "@/lib/auth/demo";
import { createClient } from "@/lib/supabase/client";
import { MB, type TestFile } from "./catalog";
import { announceDeleted } from "./deletedFiles";
import { kindOf } from "./detect";

// Files uploaded by users. The files are in the Supabase bucket "files" as <user id>/<file id>.<type>;
// their names, types and sizes are in the table "files". Who may do what is decided by the database
// (supabase/migrations), not by this code.

const BUCKET = "files";

type FileRow = {
  id: string;
  name: string;
  kind: TestFile["kind"];
  format: FileFormat;
  size_bytes: number;
  storage_path: string;
  preview_path: string | null;
  created_at: string;
};

/** What is needed to delete a file: its id in the table and where its content is. */
export type StoredFile = { uploadId: string; paths: string[] };

export type UploadedFile = TestFile & StoredFile & { createdAt: string };

/** Newest first. Without a user id: files of all users. Supabase returns at most 1,000 at once. */
export async function listUploads(userId?: string): Promise<UploadedFile[]> {
  const supabase = createClient();
  let query = supabase
    .from("files")
    .select("id, name, kind, format, size_bytes, storage_path, preview_path, created_at")
    .order("created_at", { ascending: false });
  if (userId) query = query.eq("owner_id", userId);
  const { data, error } = await query.returns<FileRow[]>();
  if (error) throw error;

  const urlOf = (path: string) => supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  // The small picture does not move, so a GIF is shown itself, unless it is too heavy for a list.
  const previewOf = (row: FileRow) => {
    if (!row.preview_path) return undefined;
    return urlOf(row.format === "gif" && row.size_bytes <= MB ? row.storage_path : row.preview_path);
  };
  return data.map((row) => ({
    uploadId: row.id,
    name: row.name,
    kind: row.kind,
    format: row.format,
    sizeBytes: row.size_bytes,
    url: urlOf(row.storage_path),
    preview: previewOf(row),
    createdAt: row.created_at,
    paths: [row.storage_path, ...(row.preview_path ? [row.preview_path] : [])],
  }));
}

/** One file on its way to the site. It remembers what is already done, so "Try again" continues from there. */
export type UploadJob = {
  id: string;
  file: File;
  name: string;
  format: FileFormat;
  resumeUrl?: string | null;
  isStored?: boolean;
  /** Small picture for the lists, or null if there is none. */
  preview: Promise<Blob | null>;
  previewPath?: string;
};

export class LoggedOutError extends Error {}
export class DemoFullError extends Error {}

async function getSession() {
  const { data } = await createClient().auth.getSession();
  if (!data.session) throw new LoggedOutError();
  return data.session;
}

export async function uploadFile(job: UploadJob, onProgress: (percent: number) => void): Promise<StoredFile> {
  const supabase = createClient();
  const { user } = await getSession();
  const userId = user.id;
  const kind = kindOf(job.format);
  const path = `${userId}/${job.id}.${job.format}`;

  if (!job.isStored) {
    // The database refuses too; this check is here to explain why (AUTH-15).
    if (user.email === DEMO_EMAIL && (await listUploads(userId)).length >= DEMO_MAX_FILES) throw new DemoFullError();
    await sendFile(job, path, onProgress);
    job.isStored = true;
  }

  if (!job.previewPath) {
    const preview = await job.preview;
    const previewPath = `${userId}/${job.id}-preview.jpg`;
    if (preview) {
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(previewPath, preview, { contentType: "image/jpeg" });
      // Without a preview the list shows an icon, so this is not a reason to fail.
      if (!error) job.previewPath = previewPath;
    }
  }

  const { error } = await supabase.from("files").insert({
    id: job.id,
    name: job.name,
    kind,
    format: job.format,
    size_bytes: job.file.size,
    storage_path: path,
    preview_path: job.previewPath ?? null,
  });
  // 23505 = this file is already in the table: the first try worked, but its answer was lost.
  if (error && error.code !== "23505") throw error;

  await addToHistory("upload", job.name, job.id);
  return { uploadId: job.id, paths: [path, ...(job.previewPath ? [job.previewPath] : [])] };
}

// Sends the file in 6 MB parts (the size Supabase requires). If the connection breaks,
// it continues from the last part instead of starting again.
function sendFile(job: UploadJob, path: string, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const upload = new Upload(job.file, {
      endpoint: `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/upload/resumable`,
      uploadUrl: job.resumeUrl,
      chunkSize: 6 * 1024 * 1024,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      uploadDataDuringCreation: true,
      storeFingerprintForResuming: false,
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
      metadata: {
        bucketName: BUCKET,
        objectName: path,
        contentType: MIME_TYPES[job.format],
        cacheControl: "3600",
      },
      // Asked before every part: a long upload can outlive one login token.
      onBeforeRequest: async (request) => {
        request.setHeader("Authorization", `Bearer ${(await getSession()).access_token}`);
      },
      onUploadUrlAvailable: () => {
        job.resumeUrl = upload.url;
      },
      onProgress: (sent, total) => onProgress(Math.floor((sent / total) * 100)),
      onSuccess: () => resolve(),
      onError: reject,
    });
    upload.start();
  });
}

/** Deletes the user's own file; the database refuses to delete anyone else's (ACC-2). */
export async function deleteUpload(file: StoredFile) {
  const supabase = createClient();
  const stored = await supabase.storage.from(BUCKET).remove(file.paths);
  if (stored.error) throw stored.error;
  const { error } = await supabase.from("files").delete().eq("id", file.uploadId);
  if (error) throw error;
  announceDeleted(file.uploadId);
}

export type HistoryEntry = {
  id: string;
  action: "upload" | "download" | "create";
  file_name: string;
  created_at: string;
};

/** Remembers an upload, a download or a created file of a logged-in user (ACC-3). Guests have no history. */
export async function addToHistory(action: HistoryEntry["action"], fileName: string, uploadId?: string) {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  if (!data.session) return;
  // The file itself is already saved, so a problem here is not shown to the user.
  const { error } = await supabase
    .from("history")
    .insert({ action, file_name: fileName, file_id: uploadId ?? null });
  if (error) console.warn("Could not save to History:", error.message);
}

export const HISTORY_LENGTH = 50;

export async function listHistory(): Promise<HistoryEntry[]> {
  const { data, error } = await createClient()
    .from("history")
    .select("id, action, file_name, created_at")
    .order("created_at", { ascending: false })
    .limit(HISTORY_LENGTH)
    .returns<HistoryEntry[]>();
  if (error) throw error;
  return data;
}

/** Deletes the user's whole history, also the entries older than the ones shown (ACC-5). Files stay. */
export async function clearHistory(userId: string) {
  const { error } = await createClient().from("history").delete().eq("user_id", userId);
  if (error) throw error;
}
