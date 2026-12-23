import type { Metadata } from "next";
import CreateForm from "@/components/create/CreateForm";

export const metadata: Metadata = { title: "Create · MediaNeed" };

export default function CreatePage() {
  return (
    <main className="container">
      <h1>Create your file</h1>
      <p className="muted">Choose what you need, and the site makes a test file for you.</p>
      <CreateForm />
    </main>
  );
}
