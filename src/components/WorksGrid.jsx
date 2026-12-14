import Link from "next/link";
import Image from "next/image";
import { shimmer, toBase64 } from "@/lib/shimmer";

const blur = `data:image/svg+xml;base64,${toBase64(shimmer(600, 800))}`;

// One grid for project and category tiles: 4 across on desktop.
export const TILE_GRID = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2";

// Tall photo tile: title at the top, a footer item at
// the bottom left, both always visible. `grayscale` shows the photo in black
// and white until hover or keyboard focus.
export function Tile({ href, image, title, footer, grayscale = false, onClick }) {
  return (
    <Link href={href} onClick={onClick} className="group relative block aspect-[4/5] overflow-hidden bg-gray-900">
      {image && (
        <Image
          src={image}
          alt={title || ""}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          placeholder="blur"
          blurDataURL={blur}
          className={`object-cover [transition:transform_0.7s_ease,filter_0.7s_ease] group-hover:scale-105 ${
            grayscale ? "grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0" : ""
          }`}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/25 to-black/50" />

      <div className="absolute top-0 inset-x-0 p-5 text-white">
        <h3 className="type-small font-semibold uppercase tracking-[0.12em] leading-snug">{title}</h3>
      </div>

      {footer}
    </Link>
  );
}

// Vertical label up the left edge, used for a project's category.
const SideLabel = ({ children }) => (
  <span className="absolute bottom-5 left-5 origin-bottom-left -rotate-90 translate-x-[1em] type-eyebrow text-white/70 whitespace-nowrap">
    {children}
  </span>
);

export default function WorksGrid({ works }) {
  return (
    <ul className={TILE_GRID}>
      {works.map((work) => (
        <li key={work.id || work.slug}>
          <Tile
            href={`/works/${work.slug}`}
            image={work.coverImage}
            title={work.title}
            footer={work.category && <SideLabel>{work.category}</SideLabel>}
          />
        </li>
      ))}
    </ul>
  );
}

export function WorksGridSkeleton({ count = 8 }) {
  return (
    <div className={TILE_GRID}>
      {[...Array(count)].map((_, i) => (
        <div key={i} className="aspect-[4/5] bg-gray-100 animate-pulse" />
      ))}
    </div>
  );
}
