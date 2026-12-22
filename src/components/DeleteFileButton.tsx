import { deleteUpload, type StoredFile } from "@/lib/files/uploads";
import ConfirmButton from "./ConfirmButton";

// Deletes the user's own file after a question (ACC-2, UPL-10).
export default function DeleteFileButton({ name, file, onDeleted }: { name: string; file: StoredFile; onDeleted?: () => void }) {
  return (
    <ConfirmButton
      label="Delete"
      name={`Delete ${name}`}
      question="Delete this file for everyone?"
      confirmLabel="Yes, delete"
      busyLabel="Deleting…"
      errorText="The file could not be deleted. Check your connection and try again."
      action={async () => {
        await deleteUpload(file);
        onDeleted?.();
      }}
    />
  );
}
