import Image from "next/image";

// The Decograph mark itself (Group 36.png, 170 × 305) is the mask, so the
// shape matches the logo exactly. The photo shows through the "d"; the tail
// below it is solid brand red, as on the profile cover. TAIL_START is the
// middle of the transparent gap between the two (rows 229–237 of 305).
const ICON_MASK = 'url("/images/Group%2036.png")';
const TAIL_START = `${(233 / 305) * 100}%`;

const maskStyle = {
  WebkitMaskImage: ICON_MASK,
  maskImage: ICON_MASK,
  WebkitMaskSize: "100% 100%",
  maskSize: "100% 100%",
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
};

// The studio's introduction beside a photo set inside the brand "d".
export default function AboutHeroSection() {
  return (
    <>
      {/* ── Introduction ──────────────────────────────────────────────────── */}
      <section className="section-y px-6 lg:px-24 max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-14 lg:gap-20 items-center">
        <div className="max-w-xl">
          <h1 className="type-h2 text-decograph-red mb-8">
            Where spaces transform and dreams come to life
          </h1>
          <p className="type-body text-gray-700 leading-relaxed mb-5">
            With a sharp eye for design and an unwavering commitment to
            precision, we turn ordinary environments into extraordinary
            experiences.
          </p>
          <p className="type-body text-gray-700 leading-relaxed">
            Our work spans retail, residential and commercial interiors, with a
            full suite of services from interior design to civil works and MEP
            (mechanical, electrical and plumbing).
          </p>
        </div>

        {/* Photo inside the brand "d" */}
        <div
          className="relative mx-auto lg:mx-0 lg:justify-self-end h-[340px] md:h-[460px] lg:h-[520px]"
          style={{ aspectRatio: "170 / 305" }}
        >
          <div
            className="absolute inset-0"
            style={{ ...maskStyle, clipPath: `inset(0 0 calc(100% - ${TAIL_START}) 0)` }}
          >
            <Image
              src="/images/hero/hero-3.webp"
              alt="A Decograph living space with a timber ceiling, round mirror and herringbone floor"
              fill
              sizes="(max-width: 1024px) 60vw, 30vw"
              className="object-cover object-[30%_40%]"
              // Crops out the white curtain on the right edge and the pale wall on
              // the left, which would otherwise blend into the white page.
              style={{ transform: "scale(1.2)", transformOrigin: "30% 40%", filter: "grayscale(1)" }}
            />
          </div>
          <div
            className="absolute inset-0 bg-decograph-red"
            style={{ ...maskStyle, clipPath: `inset(${TAIL_START} 0 0 0)` }}
            aria-hidden="true"
          />
        </div>
      </section>
    </>
  );
}
