import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account Settings",
  description:
    "Manage your B2B Cab agent profile, business information, and account security settings.",
  keywords: ["B2B Cab account settings", "travel agent profile"],
};

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
