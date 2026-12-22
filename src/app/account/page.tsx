import { redirect } from "next/navigation";

// The account opens as a side panel from the top bar (ACC-4), so this old address leads to Search.
export default function AccountPage() {
  redirect("/");
}
