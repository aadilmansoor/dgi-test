"use client";

import { useMemo } from "react";
import Link from "next/link";
import CategoryTile from "@/components/CategoryTile";
import { TILE_GRID, WorksGridSkeleton } from "@/components/WorksGrid";
import { useWorkCategories } from "@/hooks/useWorkCategories";

// Four categories, led by the three from the home page design, each shown
// with its own cover photo. A featured one that doesn't exist is swapped for
// another category, and the fourth slot is filled the same way.
const FEATURED = ["Interior Design", "Corporate Office", "Food & Beverage"];

// Ignores case and a trailing "s", so "Food & Beverage" finds "Food & Beverages".
const key = (name = "") => name.trim().toLowerCase().replace(/s$/, "");

export default function HomeCategories() {
  const { data: categories, isLoading } = useWorkCategories();

  const tiles = useMemo(() => {
    const byName = new Map(categories.map((c) => [key(c.name), c]));
    const others = categories.filter((c) => !FEATURED.some((name) => key(name) === key(c.name)));
    const picked = FEATURED.map((name) => byName.get(key(name)) ?? others.shift());
    return [...picked, ...others].filter(Boolean).slice(0, 4);
  }, [categories]);

  return (
    <section className="bg-white pb-20 lg:pb-[5vw]">
      {isLoading ? (
        <WorksGridSkeleton count={4} />
      ) : (
        <div className={TILE_GRID}>
          {tiles.map((category) => <CategoryTile key={category.slug} {...category} />)}
        </div>
      )}

      <div className="mt-12 flex justify-center px-6 lg:mt-[3.5vw]">
        <Link
          href="/works"
          className="btn btn-outline btn-lg"
        >
          View All Projects
        </Link>
      </div>
    </section>
  );
}
