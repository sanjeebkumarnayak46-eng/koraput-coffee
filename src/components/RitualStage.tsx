"use client";

import React from "react";

export function RitualStage() {
  return (
    <section
      id="ritual"
      aria-label="The Ritual of Koraput Coffee"
      className="relative flex min-h-[160vh] w-full flex-col justify-between bg-transparent py-24 md:min-h-[190vh] md:py-32"
    >
      {/* Soft ambient espresso backdrop glow behind the 3D cup (sits below z-[15] canvas) */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(201,164,97,0.09),transparent_58%)]"
        aria-hidden="true"
      />

      {/* Chapter 1: Top Beat — Opening Statement on the Left */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center px-6 md:px-10 lg:px-14">
        <div className="reveal-up max-w-md">
          <div className="mb-4 flex items-center gap-3.5">
            <span className="h-px w-8 bg-gold-warm/70" />
            <span className="eyebrow">01 · The Vessel</span>
          </div>
          <h2 className="font-display text-[clamp(2.2rem,4.6vw,3.6rem)] leading-[1.04] font-light text-ivory-parchment">
            Sculpted for{" "}
            <span className="italic text-gold-champagne">slow stillness.</span>
          </h2>
          <p className="mt-5 text-sm leading-relaxed font-light text-ivory-parchment/72 md:text-[0.95rem]">
            Warm stoneware holds heat gently while antique-gold rimwork frames
            every aromatic sip — letting Eastern Ghats florals linger long after
            the first pour.
          </p>
        </div>
      </div>

      {/* Chapter 2: Mid Beat — Overhead Crema Reveal on the Right */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl justify-end px-6 md:px-10 lg:px-14">
        <div className="reveal-up max-w-md text-right">
          <div className="mb-4 flex items-center justify-end gap-3.5">
            <span className="eyebrow">02 · The Crema</span>
            <span className="h-px w-8 bg-gold-warm/70" />
          </div>
          <h3 className="font-display text-[clamp(2rem,4vw,3.2rem)] leading-[1.06] font-light text-ivory-parchment">
            Amber swirls of{" "}
            <span className="italic text-gold-champagne">mountain honey.</span>
          </h3>
          <p className="mt-4 text-sm leading-relaxed font-light text-ivory-parchment/72 md:text-[0.95rem]">
            High-altitude sugars from red laterite soil crystallize into velvety
            tiger-striped crema crowned with delicate notes of wild cacao and
            bergamot.
          </p>
        </div>
      </div>

      {/* Chapter 3: Closing Beat — Quiet Invitation */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-6 md:px-10 lg:px-14">
        <div className="reveal-up max-w-sm">
          <div className="mb-4 flex items-center gap-3.5">
            <span className="h-px w-8 bg-gold-warm/70" />
            <span className="eyebrow">03 · The Roast</span>
          </div>
          <p className="font-display text-2xl leading-snug font-light text-ivory-parchment/90 md:text-3xl">
            Small-batch roasted in 14 kg drums to protect every hill note.
          </p>
        </div>

        <a
          href="#story"
          className="reveal-up hidden rounded-full border border-gold-warm/35 bg-espresso-void/50 px-6 py-3 text-[0.66rem] font-medium tracking-[0.24em] text-gold-champagne uppercase backdrop-blur-md transition-colors hover:border-gold-warm hover:bg-gold-warm hover:text-espresso-void md:inline-flex"
        >
          Walk the Plantations
        </a>
      </div>
    </section>
  );
}
