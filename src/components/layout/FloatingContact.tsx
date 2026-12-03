"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Phone, Send, X, Headset } from "lucide-react";
import { CONTACT_BUTTON } from "@/lib/content";
import { SITE } from "@/lib/format";

const CHANNELS = {
  phone: { label: "تماس تلفنی", href: SITE.phoneHref, icon: Phone, external: false },
  whatsapp: { label: "واتس‌اپ", href: SITE.whatsapp, icon: MessageCircle, external: true },
  bale: { label: "پیام‌رسان بله", href: SITE.bale, icon: Send, external: true },
};

/** sticky contact button — channels and visibility come from the admin settings */
export function FloatingContact() {
  const [open, setOpen] = useState(false);
  if (!CONTACT_BUTTON.enabled) return null;
  return (
    <div className="fixed bottom-5 left-5 z-[55] flex flex-col items-start gap-2">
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
                className="flex items-center gap-3 rounded-full border border-line bg-canvas py-2 pl-5 pr-2 text-sm font-bold shadow-lg shadow-olive/15"
              >
                <span className="grid size-9 place-items-center rounded-full bg-olive/12 text-olive">
                  <c.icon className="size-4" />
                </span>
                {c.label}
              </motion.a>
            );
          })}
      </AnimatePresence>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "بستن" : "ارتباط با ما"}
        aria-expanded={open}
        className="prism-bg relative grid size-14 place-items-center rounded-full shadow-xl shadow-olive/30 transition hover:scale-105"
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-olive/30" />}
        {open ? <X className="relative size-6" /> : <Headset className="relative size-6" />}
      </button>
    </div>
  );
}
