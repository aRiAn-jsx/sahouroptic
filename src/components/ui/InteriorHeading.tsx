import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./interior.module.css";

export function InteriorHeading({ title, description, photo, children }: {
  title: ReactNode;
  description?: ReactNode;
  photo: string;
  children?: ReactNode;
}) {
  return (
    <header className={styles.pageHeading}>
      <div className={styles.headingCopy}>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {children && <div className={styles.heroLinks}>{children}</div>}
      </div>
      <div className={styles.headingArt}>
        <Image src={photo} alt="" fill sizes="(max-width: 680px) 92vw, (max-width: 1480px) 58vw, 825px" fetchPriority="high" />
      </div>
    </header>
  );
}
