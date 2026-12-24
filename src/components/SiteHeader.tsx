"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { serviceCategories } from "@content/site";
import { useAuth } from "@/components/AuthProvider";
import { BrandLogo } from "@/components/BrandLogo";

export function SiteHeader() {
  const pathname = usePathname();
  const { user, profile, isAdmin, loading: authLoading, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const servicesMenuRef = useRef<HTMLDivElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (servicesMenuRef.current && !servicesMenuRef.current.contains(target)) {
        setServicesOpen(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(target)) {
        setAccountOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setServicesOpen(false);
        setAccountOpen(false);
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const displayLabel = profile?.full_name
    ? profile.full_name.split(/\s+/)[0]
    : user?.email?.split("@")[0] ?? "Account";

  const isServicesActive =
    pathname === "/services" || pathname?.startsWith("/services/");

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-rule)]/70 bg-[var(--cream)]/95 backdrop-blur-sm">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden"
      >
        <div
          className="absolute -top-6 right-[14%] h-24 w-[48%] rounded-full opacity-80"
          style={{ backgroundColor: "var(--blush-sand)" }}
        />
      </div>
      <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 sm:py-3.5">
        <Link
          href="/"
          className="inline-flex items-center py-1 pr-3 focus-visible:outline-2"
          aria-label="Ojaswani Yoga & Soundhealing home"
        >
          <BrandLogo variant="header" />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-4 lg:gap-5 md:flex">
          <Link
            href="/"
            className={`font-ui text-xs lg:text-[13px] tracking-[0.06em] transition-colors ${
              pathname === "/"
                ? "border-b-2 border-[var(--accent-rule)] pb-1 text-[var(--green)] font-medium"
                : "text-[var(--green-muted)] hover:text-[var(--green)]"
            }`}
          >
            Home
          </Link>

          <Link
            href="/about"
            className={`font-ui text-xs lg:text-[13px] tracking-[0.06em] transition-colors ${
              pathname === "/about"
                ? "border-b-2 border-[var(--accent-rule)] pb-1 text-[var(--green)] font-medium"
                : "text-[var(--green-muted)] hover:text-[var(--green)]"
            }`}
          >
            About
          </Link>

          <div className="relative" ref={servicesMenuRef}>
            <button
              type="button"
              aria-expanded={servicesOpen}
              aria-controls="desktop-services-menu"
              onClick={() => setServicesOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 font-ui text-xs lg:text-[13px] tracking-[0.06em] transition-colors ${
                isServicesActive
                  ? "border-b-2 border-[var(--accent-rule)] pb-1 text-[var(--green)] font-medium"
                  : "text-[var(--green-muted)] hover:text-[var(--green)]"
              }`}
            >
              <span>Services</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                aria-hidden="true"
                className={`transition-transform ${servicesOpen ? "rotate-180" : ""}`}
              >
                <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {servicesOpen ? (
              <div
                id="desktop-services-menu"
                className="absolute left-0 z-50 mt-2.5 w-64 rounded-2xl border hairline bg-[var(--cream-light)] p-2 shadow-[var(--shadow-soft)]"
              >
                <Link
                  href="/services"
                  onClick={() => setServicesOpen(false)}
                  className="block rounded-xl border-b hairline px-3 py-2 font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)] hover:bg-[var(--cream)]"
                >
                  All Services
                </Link>
                {serviceCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/services/${cat.id}`}
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm text-[var(--green)] hover:bg-[var(--cream)]"
                  >
                    {cat.title}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <Link
            href="/courses"
            className={`font-ui text-xs lg:text-[13px] tracking-[0.06em] transition-colors ${
              pathname === "/courses" || pathname?.startsWith("/courses/")
                ? "border-b-2 border-[var(--accent-rule)] pb-1 text-[var(--green)] font-medium"
                : "text-[var(--green-muted)] hover:text-[var(--green)]"
            }`}
          >
            Courses
          </Link>

          <Link
            href="/shop"
            className={`font-ui text-xs lg:text-[13px] tracking-[0.06em] transition-colors ${
              pathname === "/shop" || pathname?.startsWith("/shop/")
                ? "border-b-2 border-[var(--accent-rule)] pb-1 text-[var(--green)] font-medium"
                : "text-[var(--green-muted)] hover:text-[var(--green)]"
            }`}
          >
            Shop
          </Link>

          <Link
            href="/contact"
            className={`font-ui text-xs lg:text-[13px] tracking-[0.06em] transition-colors ${
              pathname === "/contact"
                ? "border-b-2 border-[var(--accent-rule)] pb-1 text-[var(--green)] font-medium"
                : "text-[var(--green-muted)] hover:text-[var(--green)]"
            }`}
          >
            Contact
          </Link>

          {!authLoading && user ? (
            <div className="relative" ref={accountMenuRef}>
              <button
                type="button"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                onClick={() => setAccountOpen((prev) => !prev)}
                className="font-ui text-xs lg:text-[13px] tracking-[0.06em] text-[var(--green)] hover:underline underline-offset-4"
              >
                {displayLabel}
              </button>
              {accountOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-2.5 w-48 rounded-2xl border hairline bg-[var(--cream-light)] p-2 shadow-[var(--shadow-soft)]"
                >
                  <Link
                    href="/account"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm text-[var(--green)] hover:bg-[var(--cream)]"
                  >
                    My account
                  </Link>
                  <Link
                    href="/account/orders"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm text-[var(--green)] hover:bg-[var(--cream)]"
                  >
                    Orders
                  </Link>
                  <Link
                    href="/account/downloads"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm text-[var(--green)] hover:bg-[var(--cream)]"
                  >
                    Downloads
                  </Link>
                  {isAdmin ? (
                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="block rounded-xl px-3 py-2 text-sm text-[var(--green)] hover:bg-[var(--cream)]"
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
              className={`font-ui text-xs lg:text-[13px] tracking-[0.06em] transition-colors ${
                pathname === "/login" || pathname === "/signup"
                  ? "border-b-2 border-[var(--accent-rule)] pb-1 text-[var(--green)] font-medium"
                  : "text-[var(--green-muted)] hover:text-[var(--green)]"
              }`}
            >
              Log in
            </Link>
          )}

          <Link
            href="/join"
            className="btn-primary whitespace-nowrap px-4 py-2 text-xs gap-1.5"
          >
            <span>Book a Session</span>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M3 8h10m-3.5-3.5L13 8l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border hairline bg-[var(--cream)] text-[var(--green)] md:hidden"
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
          <ul className="flex flex-col gap-2.5">
            <li>
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
              >
                About
              </Link>
            </li>
            <li>
              <Link
                href="/services"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
              >
                Services
              </Link>
              <ul className="mt-1 space-y-1 border-l hairline pl-3">
                {serviceCategories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/services/${cat.id}`}
                      onClick={() => setMenuOpen(false)}
                      className="block py-1 text-xs text-[var(--green-muted)]"
                    >
                      {cat.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            <li>
              <Link
                href="/courses"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
              >
                Courses
              </Link>
            </li>
            <li>
              <Link
                href="/shop"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
              >
                Shop
              </Link>
            </li>
            <li>
              <Link
                href="/faq"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green-muted)]"
              >
                FAQ
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
              >
                Contact
              </Link>
            </li>

            {!authLoading && user ? (
              <>
                <li className="border-t hairline pt-2">
                  <Link
                    href="/account"
                    onClick={() => setMenuOpen(false)}
                    className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
                  >
                    My account
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account/orders"
                    onClick={() => setMenuOpen(false)}
                    className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green-muted)]"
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
                    className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green-muted)]"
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
                  className="block py-1.5 font-ui text-sm uppercase tracking-[0.12em] text-[var(--green)]"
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
                Book a Session
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
