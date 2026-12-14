import CategoryIcon, { BuildingIcon } from "@/components/CategoryIcon";
import { Tile } from "@/components/WorksGrid";

// Category tile: the same tile as a project, with the category icon at the
// bottom left and the photo black and white until hover.
export default function CategoryTile({ name, slug, coverImage, iconSvg, iconUrl }) {
  return (
    <Tile
      href={`/works/category/${slug}`}
      // Lets the category page's back arrow return to this exact scroll spot.
      onClick={() => sessionStorage.setItem("dgi:categoryFrom", window.location.pathname)}
      image={coverImage}
      title={name}
      grayscale
      footer={
        <span className="absolute bottom-5 left-5 text-white/85">
          {iconSvg || iconUrl ? (
            <CategoryIcon iconSvg={iconSvg} iconUrl={iconUrl} size={28} />
          ) : (
            <BuildingIcon className="h-7 w-auto" />
          )}
        </span>
      }
    />
  );
}
