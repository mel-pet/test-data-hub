import { deleteCreated } from "@/lib/files/createdFiles";
import ConfirmButton from "./ConfirmButton";

type Props = {
  id: string;
  name: string;
  /** If the file is still being added to "Your files", it is deleted after that. */
  saving?: Promise<void>;
  onDeleted: () => void;
};

// Deletes a created file after a question, the same as DeleteFileButton does for uploaded ones (CRT-8, ACC-1).
// Only its owner can see a created file, so the question does not say "for everyone".
export default function DeleteCreatedButton({ id, name, saving, onDeleted }: Props) {
  return (
    <ConfirmButton
      label="Delete"
      name={`Delete ${name}`}
      question="Delete this file?"
      confirmLabel="Yes, delete"
      busyLabel="Deleting…"
      errorText="The file could not be deleted. Check your connection and try again."
      action={async () => {
        await saving;
        await deleteCreated(id);
        onDeleted();
      }}
    />
  );
}
