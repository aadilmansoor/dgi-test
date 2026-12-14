"use client";


import { useState, use } from "react";
import Link from "next/link";
import Image from "next/image";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SubscribeModal from "@/components/SubscribeModal";
import PortalPopup from "@/components/PortalPopup";
import ImageLightbox from "@/components/ImageLightbox";
import { useProject } from "@/hooks/useProject";
import { categoryHref } from "@/lib/categories";

// Desktop gallery layouts by image count: rows of a 4-column grid, each
// letter one image (a = first). Every cell is filled, whatever the count.
const GALLERY_LAYOUTS = {
  1: ["a a a a", "a a a a"],
  2: ["a a b b", "a a b b"],
  3: ["a a b b", "a a c c"],
  4: ["a a b b", "a a c d"],
  5: ["a b b c", "d b b e"],
  6: ["a a b b", "a a c c", "d d e f"],
  7: ["a a b c", "a a d d", "e f g g"],
  8: ["a b b c", "d b b e", "f f g h"],
  9: ["a b b c", "d b b e", "f g h i"],
  10: ["a a b c", "a a d e", "f g h h", "i j h h"],
  11: ["a a b c", "a a d e", "f g g h", "i j k h"],
  12: ["a b c d", "e f f g", "h f f i", "j k l l"],
  13: ["a a b c", "a a d e", "f g h h", "i j h h", "k l m m"],
  14: ["a a b c", "a a d e", "f g h h", "i j h h", "k l m n"],
};

export default function WorkDetailPage({ params }) {
  const { slug } = use(params);  
  const { data: project, isLoading } = useProject(slug || "");
  const [isSubscribeOpen, setIsSubscribeOpen] = useState(false);
  const [isMoreInfoOpen, setIsMoreInfoOpen] = useState(false);
  const [viewing, setViewing] = useState(null); // gallery index open in the lightbox


  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-8 w-64 bg-gray-200 rounded mb-4"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <h1 className="type-h1 text-decograph-red mb-4">Project not found</h1>
        <Link href="/works" className="text-decograph-red hover:underline">
          Return to Works
        </Link>
      </div>
    );
  }

  // Sort gallery by order if available
  const galleryImages = project.gallery?.sort((a, b) => (a.order || 0) - (b.order || 0)) || [];
  const categoryName = project.category || "Interior Design";

  return (
    <div className="min-h-screen bg-white pt-14 md:pt-16">
      {/* Header */}
      <Header isWhiteBg={true} isDark={true} />

      {/* Content */}
      <main className="max-w-[1280px] mx-auto px-4 lg:px-12 py-12">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between gap-4 py-4 border-b border-gray-900">
          <Link
            href={categoryHref(categoryName)}
            className="flex min-w-0 items-center gap-2 text-gray-900 hover:text-decograph-red transition-colors"
          >
            <svg className="w-6 h-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="truncate text-xl">{categoryName}</span>
          </Link>
          <button 
            onClick={() => setIsMoreInfoOpen(!isMoreInfoOpen)}
            className="flex shrink-0 items-center gap-2 whitespace-nowrap text-gray-900 hover:text-decograph-red transition-colors"
          >
            <svg 
              className={`w-6 h-6 transition-transform duration-300 ${isMoreInfoOpen ? 'rotate-45' : ''}`} 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-xl">More Info</span>
          </button>
        </div>

        {/* Expandable Description (First section usually contains summary) */}
        <div 
          className={`overflow-hidden transition-all duration-300 ease-in-out ${isMoreInfoOpen ? 'max-h-96 opacity-100 py-6' : 'max-h-0 opacity-0'}`}
        >
          <p 
            className="type-body text-gray-600 border-b border-gray-200 pb-6 max-w-3xl"
          >
             {project.sections && project.sections.length > 0 ? project.sections[0].description : "No description available."}
          </p>
        </div>

        <div className="mb-12 mt-12">
          <div className="flex items-center gap-4 mb-4 type-small text-gray-500">
            <Link
              href={categoryHref(categoryName)}
              className="bg-gray-100 px-3 py-1 rounded-full hover:text-decograph-red transition-colors"
            >
              {categoryName}
            </Link>
            {project.year && <span>{project.year}</span>}
            {project.client && (
              <>
                <span>•</span>
                <span>Client: {project.client}</span>
              </>
            )}
          </div>
          <h1 className="type-h1 text-decograph-red">
            {project.title || "Project Title"}
          </h1>
        </div>

        {/* Hero Image */}
        {project.coverImage && (
          <div className="relative mb-16 rounded-lg overflow-hidden bg-gray-100 group aspect-[3/2]">
            <Image
              src={project.coverImage}
              alt={project.title || "Project Cover"}
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover transition-transform duration-1500 ease-out group-hover:scale-110"
              placeholder="empty"
            />
          </div>
        )}

        {/* Project Details (Dynamic Sections) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-16">
          {project.sections && project.sections.map((section, idx) => (
             <div key={idx} className="space-y-3">
               <h3 className="type-h3 text-gray-900 mb-3">
                 {section.heading}
               </h3>
               <p className="type-body text-gray-600">
                 {section.description}
               </p>
             </div>
          ))}
        </div>

        {/* Gallery Grid - Single column on mobile */}
        {galleryImages.length > 0 && (
          <div className="mb-16 grid grid-cols-1 gap-4 lg:hidden">
            {galleryImages.map((img, idx) => (
              <button
                type="button"
                key={idx}
                onClick={() => setViewing(idx)}
                aria-label={`View ${project.title} image ${idx + 1}`}
                className="relative rounded-lg overflow-hidden bg-gray-100 aspect-[4/3] cursor-zoom-in"
              >
                <img
                  src={img.imageUrl}
                  alt={`${project.title} gallery ${idx + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </button>
            ))}
          </div>
        )}

        {/* Desktop gallery: a set layout for each count up to 14 (GALLERY_LAYOUTS).
            Past 14, the rest start a new block with the layout for what's left. */}
        {galleryImages.length > 0 && (
          <div className="mb-16 hidden lg:flex flex-col gap-4">
            {Array.from({ length: Math.ceil(galleryImages.length / 14) }, (_, g) => {
              const block = galleryImages.slice(g * 14, g * 14 + 14);
              const rows = GALLERY_LAYOUTS[block.length];
              return (
                <div
                  key={g}
                  className="grid grid-cols-4 gap-4"
                  style={{
                    gridTemplateAreas: rows.map((r) => `"${r}"`).join(" "),
                    gridTemplateRows: `repeat(${rows.length}, 240px)`,
                  }}
                >
                  {block.map((img, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setViewing(g * 14 + i)}
                      aria-label={`View ${project.title} image ${g * 14 + i + 1}`}
                      className="relative rounded-lg overflow-hidden bg-gray-100 cursor-zoom-in"
                      style={{ gridArea: "abcdefghijklmn"[i] }}
                    >
                      <img
                        src={img.imageUrl}
                        alt={`${project.title} gallery ${g * 14 + i + 1}`}
                        loading={g === 0 ? "eager" : "lazy"}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {viewing !== null && (
          <ImageLightbox
            images={galleryImages.map((img) => img.imageUrl)}
            index={viewing}
            onIndex={setViewing}
            onClose={() => setViewing(null)}
            alt={project.title}
          />
        )}
      </main>

      {/* Footer */}
      <Footer onSubscribeClick={() => setIsSubscribeOpen(true)} />

      {/* Subscribe Modal */}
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
