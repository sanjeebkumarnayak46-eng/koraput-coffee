"use client";

import React, { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { label: "Plantations", href: "#story" },
  { label: "Collection", href: "#collection" },
  { label: "Shop", href: "#products" },
  { label: "Order", href: "#checkout" },
  { label: "Origin", href: "#origin" },
  { label: "Contact", href: "#contact" },
];

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
          scrolled
            ? "border-b border-gold-warm/15 bg-espresso-void/80 py-3.5 backdrop-blur-xl"
            : "bg-gradient-to-b from-espresso-void/75 via-espresso-void/25 to-transparent py-6"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 md:px-10 lg:px-14">
          {/* Minimal Crest & Brand Wordmark */}
          <a
            href="#top"
            className="group flex items-center gap-3.5 focus:outline-none"
            aria-label="KORAPUT COFFEE Home"
          >
            <svg
              viewBox="0 0 36 36"
              className="h-8 w-8 shrink-0 text-gold-warm transition-transform duration-700 group-hover:scale-105"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="18"
                cy="18"
                r="16.2"
                stroke="currentColor"
                strokeWidth="0.9"
                strokeOpacity="0.55"
              />
              {/* Subtle Koraput mountain silhouette + coffee bean center */}
              <path
                d="M7 22.5L13.5 14L17.5 19L22.5 12.5L29 22.5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11 25.5H25"
                stroke="currentColor"
                strokeWidth="0.9"
                strokeOpacity="0.7"
              />
            </svg>
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg font-medium tracking-[0.22em] text-ivory-parchment md:text-xl">
                KORAPUT
              </span>
              <span className="mt-1 text-[0.6rem] font-medium tracking-[0.42em] text-gold-warm/90">
                COFFEE
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            className="hidden items-center gap-9 lg:flex"
            aria-label="Primary"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 text-[0.7rem] font-medium tracking-[0.24em] text-ivory-parchment/75 uppercase transition-colors duration-300 hover:text-gold-champagne after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-gold-warm after:transition-all after:duration-300 hover:after:w-full"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3 md:gap-5">
            <button
              type="button"
              onClick={onOpenCart}
              className="group flex items-center gap-2.5 rounded-full border border-gold-warm/25 bg-espresso-deep/50 px-4 py-2 text-[0.68rem] font-medium tracking-[0.22em] text-ivory-parchment uppercase backdrop-blur-md transition-all duration-300 hover:border-gold-warm/65 hover:bg-espresso-umber/60"
              aria-label={`Open cart (${cartCount} items)`}
            >
              <ShoppingBag className="h-3.5 w-3.5 text-gold-warm transition-transform duration-300 group-hover:-translate-y-0.5" />
              <span className="hidden sm:inline">Bag</span>
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-warm/20 px-1 text-[0.62rem] font-semibold text-gold-champagne">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-warm/20 text-ivory-parchment transition-colors hover:border-gold-warm/60 lg:hidden"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <div
        className={`fixed inset-0 z-40 bg-espresso-void/96 backdrop-blur-2xl transition-all duration-500 lg:hidden ${
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <nav
          className="flex h-full flex-col items-center justify-center gap-8 px-6"
          aria-label="Mobile"
        >
          <span className="eyebrow text-gold-warm/70">
            From the Hills. Into Your Soul.
          </span>
          <div className="gold-rule w-24" />
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-display text-4xl font-light tracking-[0.06em] text-ivory-parchment transition-colors hover:text-gold-champagne"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
