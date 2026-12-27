"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowUpRight, Mountain, Plus, Sparkles, X } from "lucide-react";
import {
  formatInr,
  SIGNATURE_COFFEES,
  SignatureCoffee,
} from "@/data/coffeeData";

interface SignatureCollectionProps {
  onAddSignatureToCart: (coffee: SignatureCoffee) => void;
}

function MeterBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[0.65rem] tracking-[0.2em] text-ivory-muted uppercase">
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={`h-[3px] w-5 rounded-full transition-colors ${
              step <= value ? "bg-gold-warm" : "bg-ivory-parchment/15"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function SignatureCollection({
  onAddSignatureToCart,
}: SignatureCollectionProps) {
  const [selected, setSelected] = useState<SignatureCoffee | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section
      id="collection"
      className="section-surface relative overflow-hidden bg-espresso-void py-28 md:py-36"
    >
      <div className="gold-rule mx-auto mb-24 max-w-6xl opacity-60" />

      <div className="relative z-30 mx-auto max-w-7xl px-6 md:px-10 lg:px-14">
        <div className="reveal-up mb-16 flex flex-col items-start justify-between gap-6 md:mb-20 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-8 bg-gold-warm/70" />
              <span className="eyebrow">Signature Coffee Collection</span>
            </div>
            <h2 className="font-display text-[clamp(2.4rem,5vw,4.3rem)] leading-[1.03] font-light text-ivory-parchment">
              Four micro-lots.{" "}
              <span className="italic text-gold-champagne">One valley.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed font-light text-ivory-muted md:text-right">
            Every estate lot is traceable to its slope, elevation, and harvest
            week in Koraput. Select any origin to inspect its cupping notes and
            brewing ritual.
          </p>
        </div>

        {/* 2x2 Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
          {SIGNATURE_COFFEES.map((coffee, idx) => (
            <article
              key={coffee.id}
              className="reveal-up group relative flex flex-col overflow-hidden rounded-sm border border-gold-warm/15 bg-espresso-rich/80 backdrop-blur-md transition-all duration-500 hover:border-gold-warm/45"
            >
              {/* Visual Frame */}
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src={coffee.image}
                  alt={coffee.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 48vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-rich via-espresso-rich/30 to-transparent" />

                <div className="absolute top-5 left-5 flex items-center gap-2 rounded-full border border-gold-warm/30 bg-espresso-void/75 px-3.5 py-1.5 backdrop-blur-md">
                  <Mountain className="h-3 w-3 text-gold-warm" />
                  <span className="text-[0.62rem] tracking-[0.2em] text-ivory-parchment uppercase">
                    {coffee.elevation}
                  </span>
                </div>

                <span className="absolute top-5 right-5 font-display text-lg text-gold-champagne/70">
                  0{idx + 1}
                </span>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-7 md:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[0.65rem] tracking-[0.24em] text-gold-warm uppercase">
                      {coffee.process} · {coffee.roast} Roast
                    </span>
                    <h3 className="mt-2 font-display text-3xl font-light text-ivory-parchment">
                      {coffee.name}
                    </h3>
                  </div>
                  <span className="font-display text-2xl text-gold-champagne">
                    {formatInr(coffee.priceInr)}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed font-light text-ivory-muted">
                  {coffee.summary}
                </p>

                {/* Tasting Notes */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {coffee.notes.map((note) => (
                    <span
                      key={note}
                      className="rounded-full border border-forest-sage/40 bg-forest-deep/65 px-3 py-1 text-[0.64rem] tracking-[0.18em] text-ivory-parchment/85 uppercase"
                    >
                      {note}
                    </span>
                  ))}
                </div>

                <div className="mt-7 space-y-2.5 border-t border-gold-warm/12 pt-5">
                  <MeterBar label="Body" value={coffee.body} />
                  <MeterBar label="Sweetness" value={coffee.sweetness} />
                </div>

                {/* Card Actions */}
                <div className="mt-7 flex items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelected(coffee)}
                    className="inline-flex items-center gap-2 text-[0.68rem] font-medium tracking-[0.22em] text-ivory-parchment/85 uppercase transition-colors hover:text-gold-champagne"
                  >
                    Tasting Dossier
                    <ArrowUpRight className="h-3.5 w-3.5 text-gold-warm" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onAddSignatureToCart(coffee)}
                    className="inline-flex items-center gap-2 rounded-full border border-gold-warm/35 px-4 py-2 text-[0.66rem] font-medium tracking-[0.2em] text-gold-champagne uppercase transition-all hover:border-gold-warm hover:bg-gold-warm hover:text-espresso-void"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add 250 g
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Interactive Tasting Dossier Modal rendered in a top-level portal */}
      {mounted &&
        selected &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-espresso-void/85 p-4 backdrop-blur-lg md:p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dossier-title"
            onClick={() => setSelected(null)}
          >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-sm border border-gold-warm/30 bg-espresso-deep shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close tasting dossier"
              className="absolute top-5 right-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-gold-warm/30 bg-espresso-void/70 text-ivory-parchment backdrop-blur-md transition-colors hover:border-gold-warm hover:text-gold-champagne"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="relative min-h-[260px] md:col-span-5">
                <Image
                  src={selected.image}
                  alt={selected.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-deep/90 via-transparent to-transparent md:bg-gradient-to-r" />
              </div>

              <div className="p-8 md:col-span-7 md:p-10">
                <span className="eyebrow flex items-center gap-2 text-[0.65rem]">
                  <Sparkles className="h-3.5 w-3.5" />
                  {selected.harvest}
                </span>
                <h3
                  id="dossier-title"
                  className="mt-3 font-display text-4xl font-light text-ivory-parchment"
                >
                  {selected.name}
                </h3>
                <p className="mt-1 text-xs tracking-[0.2em] text-ivory-muted uppercase">
                  {selected.origin} · {selected.varietal}
                </p>

                <div className="gold-rule-left my-6" />

                <p className="text-sm leading-relaxed font-light text-ivory-parchment/82">
                  {selected.story}
                </p>

                <div className="mt-6 space-y-2.5">
                  <MeterBar label="Roast" value={selected.roastLevel} />
                  <MeterBar label="Body" value={selected.body} />
                  <MeterBar label="Acidity" value={selected.acidity} />
                  <MeterBar label="Sweetness" value={selected.sweetness} />
                </div>

                <div className="mt-7 rounded-sm border border-forest-sage/30 bg-forest-deep/50 p-4">
                  <span className="block text-[0.62rem] tracking-[0.24em] text-gold-warm uppercase">
                    Recommended Brew Ritual
                  </span>
                  <p className="mt-1.5 text-sm font-light text-ivory-parchment/88">
                    {selected.brewTip}
                  </p>
                </div>

                <div className="mt-8 flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-[0.62rem] tracking-[0.2em] text-ivory-dim uppercase">
                      250 g Tin
                    </span>
                    <span className="font-display text-3xl text-gold-champagne">
                      {formatInr(selected.priceInr)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onAddSignatureToCart(selected);
                      setSelected(null);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-gold-warm px-7 py-3.5 text-[0.7rem] font-semibold tracking-[0.22em] text-espresso-void uppercase transition-colors hover:bg-gold-champagne"
                  >
                    Add to Bag
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </section>
  );
}
