"use client";

import Link from "next/link";
import CategoryTile from "@/components/CategoryTile";
import { TILE_GRID, WorksGridSkeleton } from "@/components/WorksGrid";
import { useWorkCategories } from "@/hooks/useWorkCategories";

// Project categories, in the order they appear in the company profile.
export default function PortfolioPreviewSection() {
  const { data: categories, isLoading } = useWorkCategories();

  return (
    <section id="portfolio" className="section-y px-6 lg:px-24 max-w-[1440px] mx-auto">
      {/* Section Header */}
      <div className="flex items-end justify-between gap-6 mb-12">
        <h2 className="type-h2 text-decograph-red">Projects</h2>
        <Link
          href="/works"
          className="btn btn-outline shrink-0"
        >
          View All Projects
        </Link>
      </div>

      {isLoading ? (
        <WorksGridSkeleton />
      ) : (
        <div className={TILE_GRID}>
          {categories.map((category) => (
            <CategoryTile key={category.slug} {...category} />
          ))}
        </div>
      )}
    </section>
  );
}
