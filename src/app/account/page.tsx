import type { Metadata } from "next";
import AccountPage from "@/components/AccountPage";

export const metadata: Metadata = { title: "Your account | Big Odyssey" };
export default function Page() {
  return <AccountPage />;
}
