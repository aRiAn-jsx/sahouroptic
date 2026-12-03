import styles from "./StageParticles.module.css";

const LAYERS = [34, 26, 19].map((count, layer) =>
  Array.from({ length: count }, (_, index) => ({
    left: `${((index * 29.73 + layer * 19.37) % 100).toFixed(2)}%`,
    top: `${((index * 47.61 + layer * 31.19) % 100).toFixed(2)}%`,
    opacity: 0.17 + ((index * 7) % 11) * 0.064,
    width: index % 11 === 0 ? 3 : 1 + layer * 0.5,
  })),
);

export function StageParticles({ className }: { className?: string }) {
  return (
    <div className={`${styles.particles} ${className ?? ""}`} aria-hidden="true">
      {LAYERS.map((layer, index) => (
        <div className={styles.layer} key={index}>
          {layer.map((particle, i) => <i key={i} style={particle} />)}
        </div>
      ))}
    </div>
  );
}
