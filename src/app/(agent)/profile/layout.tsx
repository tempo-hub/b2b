import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Agent Profile",
  description:
    "View and manage your B2B Cab agent profile and account security settings.",
  keywords: ["B2B Cab agent profile", "travel agent account"],
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
