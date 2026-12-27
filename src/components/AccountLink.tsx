"use client";
import Link from "next/link";
import { useAccount } from "@/account/store";
import { accountsReady } from "@/account/supabase";

export default function AccountLink() {
  const account = useAccount();
  if (!accountsReady || !account) return null;
  const { player, status } = account;
  return (
    <Link id="account" href="/account" className="inline-flex min-h-11 items-center rounded-lg px-2 font-bold text-white underline">
      {!player ? "Sign in to save" : status === "failed" ? "Not saved yet" : "My account"}
    </Link>
  );
}
