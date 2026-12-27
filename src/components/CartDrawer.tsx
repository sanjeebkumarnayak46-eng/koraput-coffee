"use client";

import React from "react";
import Image from "next/image";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatInr } from "@/data/coffeeData";

export interface CartItem {
  key: string;
  productId: string;
  type: "signature" | "product";
  weight?: string;
  grind?: string;
  name: string;
  variant: string;
  image: string;
  priceInr: number;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
}: CartDrawerProps) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.priceInr * item.quantity,
    0
  );

  const handleCheckout = () => {
    onClose();
    const target = document.getElementById("checkout");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[95] bg-espresso-void/75 backdrop-blur-sm transition-opacity duration-400 ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className={`fixed inset-y-0 right-0 z-[100] flex w-full max-w-md flex-col border-l border-gold-warm/20 bg-espresso-deep shadow-2xl transition-transform duration-500 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-gold-warm/15 px-7 py-6">
          <div>
            <span className="eyebrow text-[0.62rem]">Your Selection</span>
            <h2 className="mt-1 font-display text-2xl font-light text-ivory-parchment">
              Roastery Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-warm/25 text-ivory-parchment transition-colors hover:border-gold-warm hover:text-gold-champagne"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-7 py-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-9 w-9 text-gold-warm/45" />
              <p className="mt-4 font-display text-2xl font-light text-ivory-parchment/85">
                Your bag is empty
              </p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-ivory-dim">
                Explore our shade-grown single-estate micro-lots and handcrafted
                brewing vessels.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gold-warm/12">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-5">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-sm border border-gold-warm/20 bg-espresso-rich">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg leading-tight text-ivory-parchment">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 text-[0.68rem] text-ivory-dim">
                          {item.variant}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-ivory-dim transition-colors hover:text-gold-warm"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center gap-2 rounded-full border border-gold-warm/20 px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="p-1 text-ivory-muted hover:text-gold-champagne"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-4 text-center text-xs text-ivory-parchment">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Increase quantity"
                          className="p-1 text-ivory-muted hover:text-gold-champagne"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="font-display text-lg text-gold-champagne">
                        {formatInr(item.priceInr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-gold-warm/15 px-7 py-6">
            <div className="flex items-center justify-between">
              <span className="text-[0.68rem] tracking-[0.22em] text-ivory-muted uppercase">
                Subtotal
              </span>
              <span className="font-display text-3xl text-gold-champagne">
                {formatInr(subtotal)}
              </span>
            </div>
            <p className="mt-1.5 text-[0.68rem] text-ivory-dim">
              Complimentary pan-India courier shipping on orders above ₹1,500.
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="mt-5 w-full rounded-full bg-gold-warm py-3.5 text-[0.7rem] font-semibold tracking-[0.24em] text-espresso-void uppercase transition-colors hover:bg-gold-champagne"
            >
              Proceed to Payment &amp; Delivery
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
