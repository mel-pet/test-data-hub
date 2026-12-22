import { kindOf } from "@/lib/fileTypes";
import { createClient } from "@/lib/supabase/client";
import { nameOf, type FileRequest } from "./create";
import { announceDeleted } from "./deletedFiles";

// Created files in "Your files" (CRT-10). The table "created_files" keeps only what the person chose,
// not the file itself, so it takes no storage. The browser makes the same file again on Download.

export type CreatedFile = { id: string; name: string; request: FileRequest; createdAt: string };

type CreatedRow = {
  id: string;
  format: FileRequest["format"];
  size: number;
  unit: FileRequest["unit"];
  width: number | null;
  height: number | null;
  created_at: string;
};

/** Newest first. The database returns only the user's own files. */
export async function listCreated(): Promise<CreatedFile[]> {
  const { data, error } = await createClient()
    .from("created_files")
    .select("id, format, size, unit, width, height, created_at")
    .order("created_at", { ascending: false })
    .returns<CreatedRow[]>();
  if (error) throw error;
  return data.map(({ id, format, size, unit, width, height, created_at }) => {
    // Video and audio have no chosen width and height.
    const request = { format, size, unit, width: width ?? 0, height: height ?? 0 };
    return { id, name: nameOf(request), request, createdAt: created_at };
  });
}

export async function saveCreated(id: string, { format, size, unit, width, height }: FileRequest) {
  const isImage = kindOf(format) === "image";
  const { error } = await createClient()
    .from("created_files")
    .insert({ id, format, size, unit, width: isImage ? width : null, height: isImage ? height : null });
  if (error) throw error;
}

export async function deleteCreated(id: string) {
  const { error } = await createClient().from("created_files").delete().eq("id", id);
  if (error) throw error;
  announceDeleted(id);
}
