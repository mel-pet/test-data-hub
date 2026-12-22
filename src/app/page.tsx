import DemoPopup from "@/components/DemoPopup";
import GuestPopup from "@/components/GuestPopup";
import Clouds from "@/components/Clouds";
import FileSearch from "@/components/search/FileSearch";

export default function SearchPage() {
  return (
    <main className="container">
      <Clouds place="search" />
      <h1>Search</h1>
      <p className="muted">Find test images, videos and audio files for your testing.</p>
      <FileSearch />
      <GuestPopup />
      <DemoPopup />
    </main>
  );
}
