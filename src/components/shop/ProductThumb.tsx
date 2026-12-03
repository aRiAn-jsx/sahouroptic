import { Briefcase, Link2, SprayCan, Sparkles } from "lucide-react";
import type { Product } from "@/lib/products";
import { GlassesSVG } from "../GlassesSVG";

const ICONS = { case: Briefcase, cloth: Sparkles, spray: SprayCan, chain: Link2 };

/** stylised packshot for skincare until real product photos are uploaded */
function SkincarePack({ product, className = "" }: { product: Product; className?: string }) {
  const tube = product.icon === "tube";
  const c = product.accent;
  return (
    <svg viewBox="0 0 200 160" className={`w-full drop-shadow-[0_16px_18px_rgba(60,66,40,0.2)] ${className}`} aria-hidden>
      {tube ? (
        <g transform="rotate(-14 100 80)">
          <path d="M40 58 h104 l14 8 v28 l-14 8 h-104 z" fill="#fdfdfd" stroke="#d8dccb" />
          <path d="M40 58 h104 l14 8 v28 l-14 8 h-104 z" fill={c} opacity="0.55" />
          <rect x="158" y="68" width="22" height="24" rx="4" fill="#859163" />
          <rect x="34" y="56" width="10" height="48" rx="2" fill="#eceee3" stroke="#d8dccb" />
          <text x="98" y="78" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2a2f1f" fontFamily="inherit">{product.brand}</text>
          {product.spf && <text x="98" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#55622f" fontFamily="inherit">SPF {product.spf}</text>}
        </g>
      ) : (
        <g>
          <rect x="74" y="24" width="52" height="18" rx="4" fill="#859163" />
          <rect x="84" y="14" width="32" height="12" rx="3" fill="#6b7a45" />
          <rect x="62" y="40" width="76" height="104" rx="18" fill="#fdfdfd" stroke="#d8dccb" />
          <rect x="62" y="40" width="76" height="104" rx="18" fill={c} opacity="0.5" />
          <text x="100" y="90" textAnchor="middle" fontSize="11" fontWeight="800" fill="#2a2f1f" fontFamily="inherit">{product.brand}</text>
          {product.spf && <text x="100" y="108" textAnchor="middle" fontSize="10" fontWeight="700" fill="#55622f" fontFamily="inherit">SPF {product.spf}</text>}
        </g>
      )}
    </svg>
  );
}

export function ProductThumb({ product, className = "" }: { product: Product; className?: string }) {
  if (product.look) {
    return <GlassesSVG config={product.look} className={`w-full drop-shadow-[0_18px_22px_rgba(60,66,40,0.22)] ${className}`} />;
  }
  if (product.icon === "tube" || product.icon === "bottle") return <SkincarePack product={product} className={className} />;
  const Icon = ICONS[product.icon ?? "case"];
  return (
    <div className={`grid place-items-center ${className}`}>
      <Icon className="size-16 drop-shadow-[0_12px_18px_rgba(60,66,40,0.22)]" strokeWidth={1.2} style={{ color: "#859163" }} />
    </div>
  );
}
