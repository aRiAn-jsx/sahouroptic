"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Phone, Send, X, Headset } from "lucide-react";
import { CONTACT_BUTTON } from "@/lib/content";
import {useCatalog} from "@/lib/useCatalog";
import {siteInfo} from "@/lib/catalog";

export function FloatingContact() {
  const SITE=siteInfo(useCatalog());
const CHANNELS = {
  phone: { label: "تماس تلفنی", href: SITE.phoneHref, icon: Phone, external: false },
  whatsapp: { label: "واتس‌اپ", href: SITE.whatsapp, icon: MessageCircle, external: true },
  bale: { label: "پیام‌رسان بله", href: SITE.bale, icon: Send, external: true },
};

/** sticky contact button — channels and visibility come from the admin settings */

  const [open, setOpen] = useState(false);
  if (!CONTACT_BUTTON.enabled) return null;
  return (
    <div className="fixed bottom-5 left-[max(12px,calc((100vw-var(--site-width))/2-18px))] z-[55] flex flex-col items-start gap-2">
      <AnimatePresence>
        {open &&
          CONTACT_BUTTON.channels.map((id, i) => {
            const c = CHANNELS[id];
            return (
              <motion.a
                key={id}
                href={c.href}
                target={c.external ? "_blank" : undefined}
                rel="noopener"
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.9 }}
                transition={{ delay: (CONTACT_BUTTON.channels.length - i - 1) * 0.04 }}
                className="flex items-center gap-3 rounded-full border border-[#2d382e]/14 bg-[#faf9f6] py-2 pl-5 pr-2 text-sm font-bold text-[#1b1b19] shadow-lg shadow-[#1b241d]/10 transition hover:border-[#2f563e]/35 hover:bg-[#edf5ef] hover:text-[#2f563e]"
              >
                <span className="grid size-9 place-items-center rounded-full bg-[#2f563e]/12 text-[#2f563e]">
                  <c.icon className="size-4" />
                </span>
                {c.label}
              </motion.a>
            );
          })}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "بستن" : "ارتباط با ما"}
        aria-expanded={open}
        className="relative grid size-13 cursor-pointer place-items-center rounded-full bg-[#143e36] text-[#e2f5c5] ring-4 ring-white/80 shadow-xl shadow-[#2f563e]/28 transition hover:scale-105 hover:bg-[#3f7052]"
      >
        {open ? <X className="relative size-5" /> : <Headset className="relative size-5" />}
      </button>
    </div>
  );
}
