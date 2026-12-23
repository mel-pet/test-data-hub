import type { Metadata } from "next";
import UploadZone from "@/components/upload/UploadZone";

export const metadata: Metadata = { title: "Upload · MediaNeed" };

export default function UploadPage() {
  return (
    <main className="container">
      <h1>Upload</h1>
      <p className="muted">
        Share your own test files. Everyone can find and download them, so please do not upload anything private.
      </p>
      <UploadZone />
    </main>
  );
}
