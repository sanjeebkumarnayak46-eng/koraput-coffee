"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send, Star } from "lucide-react";

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Private Tasting & Estate Visit");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <footer
      id="contact"
      className="section-surface relative overflow-hidden bg-espresso-void pt-28 pb-12 md:pt-36"
    >
      <div className="gold-rule mx-auto mb-24 max-w-6xl opacity-60" />

      <div className="relative z-30 mx-auto max-w-7xl px-6 md:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
          {/* Left: Locations & Coordinates */}
          <div className="reveal-up lg:col-span-5">
            <div className="mb-5 flex items-center gap-4">
              <span className="h-px w-8 bg-gold-warm/70" />
              <span className="eyebrow">Contact &amp; Locations</span>
            </div>
            <h2 className="font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[1.04] font-light text-ivory-parchment">
              Visit the hills.{" "}
              <span className="italic text-gold-champagne">
                Taste the mist.
              </span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed font-light text-ivory-muted">
              For wholesale micro-lot allocations, hospitality partnerships, or
              private cupping sessions in Koraput and Bhubaneswar, reach our
              roastery desk directly.
            </p>

            <div className="mt-10 space-y-7 border-t border-gold-warm/15 pt-8">
              <div className="flex gap-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-warm" />
                <div>
                  <h3 className="text-xs font-medium tracking-[0.22em] text-ivory-parchment uppercase">
                    Koraput Coffee House · Semiliguda
                  </h3>
                  <p className="mt-1.5 text-sm font-light text-ivory-muted">
                    NH 26, Main Road, Gopabandhu Nagar
                    <br />
                    Semiliguda, Odisha 764036
                    <br />
                    <span className="text-xs text-ivory-dim">
                      Opposite Lemon Castle Hotel
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-warm" />
                <div>
                  <h3 className="text-xs font-medium tracking-[0.22em] text-ivory-parchment uppercase">
                    Bhubaneswar Tasting Salon
                  </h3>
                  <p className="mt-1.5 text-sm font-light text-ivory-muted">
                    14 Forest Park Avenue, Near Ekamra Haat
                    <br />
                    Bhubaneswar, Odisha 751009, India
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-8 gap-y-4 pt-1 text-sm font-light text-ivory-muted">
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-gold-warm" />
                  <span>Monday–Sunday · 8:00 AM – 9:00 PM</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Star className="h-4 w-4 fill-gold-warm text-gold-warm" />
                  <span>4.6 / 5 (55 reviews)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-gold-warm" />
                  <span>+91 90788 81222</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-gold-warm" />
                  <span>info@koraputcoffeehouse.com</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Inquiry Form */}
          <div className="reveal-up lg:col-span-7">
            <div className="rounded-sm border border-gold-warm/20 bg-espresso-rich/80 p-8 backdrop-blur-xl md:p-10">
              {submitted ? (
                <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
                  <CheckCircle2 className="h-10 w-10 text-gold-warm" />
                  <h3 className="mt-5 font-display text-3xl font-light text-ivory-parchment">
                    Thank you, {name}.
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed font-light text-ivory-muted">
                    Your inquiry regarding{" "}
                    <span className="text-gold-champagne">{subject}</span> has
                    been received by our Koraput roastery concierge. We will
                    respond to {email} within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName("");
                      setEmail("");
                      setMessage("");
                    }}
                    className="mt-8 rounded-full border border-gold-warm/35 px-6 py-2.5 text-[0.66rem] tracking-[0.22em] text-gold-champagne uppercase transition-colors hover:border-gold-warm hover:bg-gold-warm hover:text-espresso-void"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-[0.64rem] tracking-[0.24em] text-gold-warm uppercase">
                        Your Name
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ananya Mohanty"
                        className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/60 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-[0.64rem] tracking-[0.24em] text-gold-warm uppercase">
                        Email Address
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="ananya@example.com"
                        className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/60 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-[0.64rem] tracking-[0.24em] text-gold-warm uppercase">
                      Inquiry Focus
                    </span>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-sm border border-gold-warm/20 bg-espresso-void/60 px-4 py-3 text-sm text-ivory-parchment focus:border-gold-warm focus:outline-none"
                    >
                      <option className="bg-espresso-deep">
                        Private Tasting &amp; Estate Visit
                      </option>
                      <option className="bg-espresso-deep">
                        Micro-Lot Allocation &amp; Wholesale
                      </option>
                      <option className="bg-espresso-deep">
                        Corporate &amp; Bespoke Gifting
                      </option>
                      <option className="bg-espresso-deep">
                        Press &amp; Collaborations
                      </option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-[0.64rem] tracking-[0.24em] text-gold-warm uppercase">
                      Message
                    </span>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your preferred roast profile, guest count, or partnership vision..."
                      className="w-full resize-none rounded-sm border border-gold-warm/20 bg-espresso-void/60 px-4 py-3 text-sm text-ivory-parchment placeholder:text-ivory-dim focus:border-gold-warm focus:outline-none"
                    />
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className="text-[0.66rem] text-ivory-dim">
                      Direct from Koraput · Response within 24 hrs
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2.5 rounded-full bg-gold-warm px-8 py-3.5 text-[0.7rem] font-semibold tracking-[0.22em] text-espresso-void uppercase transition-colors hover:bg-gold-champagne"
                    >
                      Send Inquiry
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Footer Wordmark Bar */}
        <div className="mt-24 flex flex-col items-center justify-between gap-6 border-t border-gold-warm/15 pt-10 sm:flex-row">
          <div className="flex flex-col items-center sm:items-start">
            <span className="font-display text-2xl tracking-[0.22em] text-ivory-parchment">
              KORAPUT COFFEE
            </span>
            <span className="mt-1 text-[0.62rem] tracking-[0.34em] text-gold-warm/80 uppercase">
              From the Hills. Into Your Soul.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-[0.64rem] tracking-[0.22em] text-ivory-dim uppercase">
            <a href="#story" className="transition-colors hover:text-gold-champagne">
              Plantations
            </a>
            <a href="#collection" className="transition-colors hover:text-gold-champagne">
              Collection
            </a>
            <a href="#products" className="transition-colors hover:text-gold-champagne">
              Shop
            </a>
            <a href="#origin" className="transition-colors hover:text-gold-champagne">
              Origin
            </a>
          </div>

          <p className="text-[0.64rem] tracking-[0.16em] text-ivory-dim">
            © {new Date().getFullYear()} KORAPUT COFFEE · Odisha, India
          </p>
        </div>
      </div>
    </footer>
  );
}
