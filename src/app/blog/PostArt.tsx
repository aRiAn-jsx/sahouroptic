import { GlassesSVG } from "@/components/GlassesSVG";
import surface from "@/components/ui/light-reflection.module.css";
import type { Post } from "@/lib/posts";
import styles from "./journal.module.css";

export function PostArt({ post }: { post: Post }) {
  const lenses = post.slug === "contact-lens-guide";
  return (
    <div className={styles.art} data-lenses={lenses || undefined} aria-hidden="true">
      <span className={styles.artLens}><span className={surface.reflection} /></span>
      {lenses ? <span className={styles.secondLens} /> : <GlassesSVG config={post.look} />}
    </div>
  );
}
