// The /account page.
import type { Metadata } from "next";
import AccountPage from "@/features/account/AccountPage";

export const metadata: Metadata = { title: "Your account | Big Odyssey" };
export default function Page() {
  return <AccountPage />;
}
