import Image from "next/image";
import type { Post } from "@/lib/posts";
import styles from "./journal.module.css";

const COVERS: Record<string, string> = {
  "contact-lens-guide": "/images/hero/contact-lens.webp",
  "frame-for-face-shape": "/images/hero/frame-guide.webp",
  "blue-light-truth": "/images/hero/blue-light.webp",
  "kids-first-glasses": "/images/hero/kids.webp",
};

export function PostArt({ post, featured = false }: { post: Post; featured?: boolean }) {
  return (
    <div className={styles.art}>
      <Image
        src={COVERS[post.slug] ?? COVERS["frame-for-face-shape"]}
        alt=""
        fill
        sizes={featured ? "(max-width: 720px) 90vw, 710px" : "(max-width: 720px) 35vw, 430px"}
        fetchPriority={featured ? "high" : undefined}
      />
    </div>
  );
}
