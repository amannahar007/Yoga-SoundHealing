"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/classes", label: "Classes" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b hairline bg-[var(--cream)]">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6 sm:py-5">
        <Link
          href="/"
          className="inline-flex items-center py-2 pr-4 focus-visible:outline-2"
          aria-label="Ojaswani Yoga & Soundhealing home"
        >
          <BrandLogo variant="header" priority />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:gap-7 md:flex">
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-ui text-sm uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "border-b border-[var(--green)] pb-0.5 text-[var(--green)]"
                    : "text-[var(--green-muted)] hover:text-[var(--green)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link href="/join" className="btn-primary">
            Join
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-[3px] border border-[var(--green)] text-[var(--green)] md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="square" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="square" />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t hairline bg-[var(--cream-soft)] px-4 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-3">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`block py-2 font-ui text-sm uppercase tracking-[0.12em] ${
                      active ? "font-medium text-[var(--green)]" : "text-[var(--green-muted)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Link
                href="/join"
                onClick={() => setMenuOpen(false)}
                className="btn-primary w-full"
              >
                Join a class
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
