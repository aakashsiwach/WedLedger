"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";

const primary = [
  { href: "/dashboard", label: "Home", icon: "⌂" },
  { href: "/weddings", label: "Weddings", icon: "♡" },
  { href: "/vendors", label: "Vendors", icon: "♧" },
  { href: "/bookings", label: "Bookings", icon: "▣" },
  { href: "/payments", label: "Payments", icon: "₹" },
];
const secondary = [
  { href: "/expenses", label: "Expenses", icon: "＋" },
  { href: "/documents", label: "Documents", icon: "▤" },
  { href: "/invitations", label: "Invitations", icon: "✉" },
  { href: "/members", label: "Members", icon: "♙" },
  { href: "/activity", label: "Activity", icon: "◷" },
  { href: "/profile", label: "Profile", icon: "◉" },
];

export function MobileNavigation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const weddingId = searchParams.get("wedding");
  const hrefFor = (href: string) => weddingId && href !== "/weddings" ? href + "?wedding=" + encodeURIComponent(weddingId) : href;
  const [moreOpen, setMoreOpen] = useState(false);
  if (!pathname || pathname === "/login" || pathname.startsWith("/reset-password") || pathname === "/setup" || pathname === "/") return null;
  const active = (href: string) => pathname === href || (href !== "/dashboard" && pathname.startsWith(href + "/"));
  return (
    <nav className="mobile-navigation" aria-label="Main navigation">
      {primary.map((item) => (
        <Link key={item.href} href={hrefFor(item.href)} className={active(item.href) ? "mobile-nav-link active" : "mobile-nav-link"} aria-current={active(item.href) ? "page" : undefined}>
          <span aria-hidden="true">{item.icon}</span><small>{item.label}</small>
        </Link>
      ))}
      <button type="button" className={secondary.some(item => active(item.href)) ? "mobile-nav-link active" : "mobile-nav-link"} aria-expanded={moreOpen} onClick={() => setMoreOpen(value => !value)}>
        <span aria-hidden="true">•••</span><small>More</small>
      </button>
      {moreOpen && <div className="mobile-more-menu">{secondary.map(item => <Link key={item.href} href={hrefFor(item.href)} onClick={() => setMoreOpen(false)} className={active(item.href) ? "active" : ""}><span>{item.icon}</span>{item.label}</Link>)}</div>}
    </nav>
  );
}
