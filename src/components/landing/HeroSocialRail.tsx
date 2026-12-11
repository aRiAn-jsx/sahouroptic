"use client";

import { MessageCircle, Phone, Send } from "lucide-react";
import { SITE } from "@/lib/format";
import styles from "./landing.module.css";

function InstagramIcon({ size = 17, strokeWidth = 1.75 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    id: "instagram",
    label: "اینستاگرام ساهور",
    href: SITE.instagram,
    icon: InstagramIcon,
    external: true,
  },
  {
    id: "whatsapp",
    label: "واتس‌اپ",
    href: SITE.whatsapp,
    icon: MessageCircle,
    external: true,
  },
  {
    id: "bale",
    label: "پیام‌رسان بله",
    href: SITE.bale,
    icon: Send,
    external: true,
  },
  {
    id: "phone",
    label: "تماس تلفنی",
    href: SITE.phoneHref,
    icon: Phone,
    external: false,
  },
] as const;

export function HeroSocialRail() {
  return (
    <aside className={styles.socialRail} aria-label="شبکه‌های اجتماعی و ارتباط با ساهور">
      <span className={styles.socialLine} aria-hidden="true" />
      <ul className={styles.socialList}>
        {SOCIAL_LINKS.map(({ id, label, href, icon: Icon, external }) => (
          <li key={id}>
            <a
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className={styles.socialLink}
              aria-label={label}
              data-label={label}
            >
              <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <span className={styles.socialLine} aria-hidden="true" />
    </aside>
  );
}
