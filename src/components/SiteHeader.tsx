"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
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
  const { user, profile, isAdmin, loading: authLoading, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const displayLabel = profile?.full_name
    ? profile.full_name.split(/\s+/)[0]
    : user?.email?.split("@")[0] ?? "Account";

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

        <nav aria-label="Primary navigation" className="hidden items-center gap-4 lg:gap-6 md:flex">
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

          {!authLoading && user ? (
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((prev) => !prev)}
                className="font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)] hover:underline underline-offset-4"
              >
                {displayLabel}
              </button>
              {accountOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-48 rounded-[3px] border hairline bg-[var(--cream-light)] p-2 shadow-sm"
                >
                  <Link
                    href="/account"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-[3px] px-3 py-2 text-sm text-[var(--green)] hover:bg-[var(--cream)]"
                  >
                    My account
                  </Link>
                  <Link
                    href="/account/orders"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-[3px] px-3 py-2 text-sm text-[var(--green)] hover:bg-[var(--cream)]"
                  >
                    Orders
                  </Link>
                  <Link
                    href="/account/downloads"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-[3px] px-3 py-2 text-sm text-[var(--green)] hover:bg-[var(--cream)]"
                  >
                    Downloads
                  </Link>
                  {isAdmin ? (
                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="block rounded-[3px] px-3 py-2 text-sm text-[var(--green)] hover:bg-[var(--cream)]"
                    >
                      Admin CRM
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      void signOut();
                    }}
                    className="mt-1 block w-full border-t hairline px-3 py-2 text-left text-sm text-[var(--green)] hover:bg-[var(--cream)]"
                  >
                    Log out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Link
              href="/login"
              className={`font-ui text-sm uppercase tracking-[0.12em] transition-colors ${
                pathname === "/login"
                  ? "border-b border-[var(--green)] pb-0.5 text-[var(--green)]"
                  : "text-[var(--green-muted)] hover:text-[var(--green)]"
              }`}
            >
              Log in
            </Link>
          )}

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

            {!authLoading && user ? (
              <>
                <li className="border-t hairline pt-2">
                  <Link
                    href="/account"
                    onClick={() => setMenuOpen(false)}
                    className="block py-2 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
                  >
                    My account
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account/orders"
                    onClick={() => setMenuOpen(false)}
                    className="block py-2 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green-muted)]"
                  >
                    Orders
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void signOut();
                    }}
                    className="block py-2 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green-muted)]"
                  >
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <li className="border-t hairline pt-2">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block py-2 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
                >
                  Log in
                </Link>
              </li>
            )}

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
