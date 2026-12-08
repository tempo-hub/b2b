"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

interface PortalHeaderProps {
  homeHref: string;
  portalName: string;
  userName: string;
  links: { href: string; label: string }[];
}

export default function PortalHeader({
  homeHref,
  portalName,
  userName,
  links,
}: PortalHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/session", { method: "DELETE" });
      if (!response.ok) {
        setLogoutError("Unable to sign out. Please try again.");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setLogoutError("Unable to reach the server. Please try again.");
    }
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-6">
          <Link href={homeHref} className="text-lg font-extrabold text-blue-900">
            B2B <span className="font-medium text-sky-600">CAB</span>
          </Link>
          <span className="hidden border-l border-slate-200 pl-6 text-sm font-semibold text-slate-600 sm:inline">
            {portalName}
          </span>
          <nav className="flex items-center gap-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`text-sm font-semibold ${
                  pathname === link.href
                    ? "text-sky-700"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm font-medium text-slate-600 sm:inline">
            {userName}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sign out
          </button>
        </div>
        {logoutError && (
          <p role="alert" className="w-full text-right text-xs text-rose-600">
            {logoutError}
          </p>
        )}
      </div>
    </header>
  );
}
