import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Travel Agent Login",
  description:
    "Sign in to your B2B Cab travel agent account to book cabs and manage your business trips.",
  keywords: ["B2B Cab login", "travel agent portal login", "cab booking login"],
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
