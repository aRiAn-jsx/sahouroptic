import type { ReactNode } from "react";
import surface from "./light-reflection.module.css";
import styles from "./interior.module.css";

export function InteriorHeading({ title, description, art, children }: {
  title: ReactNode;
  description?: ReactNode;
  art?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className={styles.pageHeading}>
      <div className={styles.headingCopy}>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children && <div className={styles.heroLinks}>{children}</div>}
      </div>
      <div className={styles.headingArt} aria-hidden="true">
        <span className={styles.headingLens}>
          <span className={`${surface.reflection} ${surface.entrance}`} />
        </span>
        {art}
      </div>
    </header>
  );
}
