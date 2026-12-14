"use client";

import { useState, useMemo, useRef, useLayoutEffect, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SubscribeModal from "@/components/SubscribeModal";
import PortalPopup from "@/components/PortalPopup";
import CategoryTile from "@/components/CategoryTile";
import { TILE_GRID, WorksGridSkeleton } from "@/components/WorksGrid";
import RevealRow from "@/components/RevealRow";
import ContactCtaSection from "@/components/ContactCtaSection";
import { useWorkCategories } from "@/hooks/useWorkCategories";

gsap.registerPlugin(ScrollTrigger);

const projectDescription = (project) =>
  project.sections?.[0]?.description || project.description || "";

export default function PortfolioPage() {
  const [isSubscribeOpen, setIsSubscribeOpen] = useState(false);
  const { data: categories, isLoading } = useWorkCategories();

  const introLeftRef = useRef(null);
  const introRightRef = useRef(null);

  // The latest work from each category.
  const featured = useMemo(() => categories
    .map((category) => ({ category, project: category.projects.find((p) => p.coverImage) }))
    .filter(({ project }) => project), [categories]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(introLeftRef.current, {
        clipPath: "inset(0 0 100% 0)", y: 20, duration: 1.2, ease: "power3.out",
        scrollTrigger: { trigger: introLeftRef.current, start: "top 82%" },
      });
      gsap.from(introRightRef.current, {
        opacity: 0, y: 36, duration: 1.1, ease: "power3.out", delay: 0.2,
        scrollTrigger: { trigger: introLeftRef.current, start: "top 82%" },
      });
    });
    return () => ctx.revert();
  }, []);

  // Sections below grow once the data arrives, so recalculate scroll positions.
  useEffect(() => {
    if (!isLoading) ScrollTrigger.refresh();
  }, [isLoading, categories]);

  return (
    <div className="min-h-screen bg-white pt-14 md:pt-16">
      <Header isWhiteBg={true} isDark={true} />

      {/* ── Intro ─────────────────────────────────────────────────────────── */}
      <section className="section-y !pb-10 md:!pb-14 px-6 lg:px-24 max-w-[1440px] mx-auto">
        <div>
          <h1 ref={introLeftRef} className="type-h2 text-decograph-red mb-4">Our Works</h1>
          <div className="w-20 h-0.5 bg-decograph-red mb-8" />
          <p ref={introRightRef} className="type-body text-gray-600 max-w-2xl">
            From residential abodes that exude comfort and style to commercial
            spaces that inspire productivity and creativity, we orchestrate
            interiors that resonate with your purpose.
          </p>
        </div>
      </section>

      {/* ── Category Grid ─────────────────────────────────────────────────── */}
      <section className="pb-16 md:pb-24 px-4 lg:px-8">
        <div className="max-w-[1400px] mx-auto">
          {isLoading ? (
            <WorksGridSkeleton />
          ) : categories.length > 0 ? (
            <div className={TILE_GRID}>
              {categories.map((category) => (
                <CategoryTile key={category.slug} {...category} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-gray-500">
              <p>No works found.</p>
            </div>
          )}
        </div>
      </section>

      {/* ── Featured work from each category ──────────────────────────────── */}
      {featured.length > 0 && (
        <section className="section-y !pb-0">
          <div className="px-6 lg:px-24 max-w-[1440px] mx-auto mb-14">
            <h2 className="type-h2 text-decograph-red mb-4">Featured Projects</h2>
            <div className="w-20 h-0.5 bg-decograph-red" />
          </div>

          {featured.map(({ category, project }, idx) => (
            <RevealRow
              key={project.id || project.slug}
              num={String(idx + 1).padStart(2, "0")}
              eyebrow={category.name}
              title={project.title}
              description={projectDescription(project)}
              image={project.coverImage}
              href={`/works/${project.slug}`}
              reversed={idx % 2 !== 0}
            />
          ))}
        </section>
      )}

      <ContactCtaSection />

      <Footer onSubscribeClick={() => setIsSubscribeOpen(true)} />

      {isSubscribeOpen && (
        <PortalPopup
          overlayColor="rgba(0, 0, 0, 0.8)"
          placement="Centered"
          onOutsideClick={() => setIsSubscribeOpen(false)}
        >
          <SubscribeModal onClose={() => setIsSubscribeOpen(false)} />
        </PortalPopup>
      )}
    </div>
  );
}
