import GuestPopup from "@/components/GuestPopup";
import FileSearch from "@/components/search/FileSearch";

export default function SearchPage() {
  return (
    <main className="container">
      <h1>Search</h1>
      <p className="muted">Find test images, videos and audio files for your testing.</p>
      <FileSearch />
      <GuestPopup />
    </main>
  );
}
