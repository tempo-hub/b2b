import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Account",
    template: "%s | B2B Cab",
  },
  description:
    "Access or create your B2B Cab travel agent account to manage cab bookings across India.",
  keywords: ["B2B Cab account", "travel agent registration"],
  robots: { index: false, follow: false },
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
