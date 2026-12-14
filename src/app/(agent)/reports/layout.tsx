import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Booking Reports",
  description:
    "Review and export your travel agency's cab booking, trip, and commission reports.",
  keywords: ["cab booking reports", "travel agent trip reports"],
};

export default function ReportsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
