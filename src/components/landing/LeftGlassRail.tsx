import { Grid2X2 } from "lucide-react";
import { modelNumber, type ShowroomProduct } from "./productsData";
import styles from "./landing.module.css";

export function LeftGlassRail({ products, active, onSelect, onOpen }: {
  products: ShowroomProduct[];
  active: number;
  onSelect: (index: number) => void;
  onOpen: () => void;
}) {
  return (
    <div className={styles.rail} role="group" aria-label="انتخاب فریم">
      <button type="button" className={styles.collection} onClick={onOpen} aria-haspopup="dialog" aria-controls="top-ten-sheet">
        <Grid2X2 size={19} />
        <span lang="en">TOP 10</span>
      </button>
      <div className={styles.railNumbers} dir="ltr">
        {products.map((product, index) => (
          <button key={product.slug} type="button" aria-label={product.name} aria-pressed={index === active} onClick={() => onSelect(index)}>
            {modelNumber(index)}
          </button>
        ))}
      </div>
    </div>
  );
}
