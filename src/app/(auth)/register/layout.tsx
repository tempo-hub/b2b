import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Travel Agent Registration",
  description:
    "Create a B2B Cab account to book cabs across India, manage travel bookings, and access agent services.",
  keywords: [
    "B2B Cab registration",
    "travel agent account",
    "join cab booking platform",
  ],
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
