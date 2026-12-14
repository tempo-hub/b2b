import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Administrator Login",
  description: "Sign in to securely administer the B2B Cab platform.",
  keywords: ["B2B Cab admin login", "cab platform administration"],
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
