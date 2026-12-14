import Image from "next/image";

const PHOTO = "/images/vision-reality.webp";

// Static split: the left half in black and white (the vision), the right in
// colour (the built reality), with a dark centre wash so the text reads.
export default function CreativeSection() {
  return (
    <section className="relative h-[60vh] min-h-[420px] md:h-[70vh] w-full overflow-hidden">
      <Image
        src={PHOTO}
        alt="Living and dining interior by Decograph Interiors"
        fill
        sizes="100vw"
        quality={90}
        className="object-cover object-center"
      />
      {/* Black and white copy of the same photo, clipped to the left half */}
      <div className="absolute inset-0" style={{ clipPath: "inset(0 50% 0 0)" }}>
        <Image
          src={PHOTO}
          alt=""
          aria-hidden
          fill
          sizes="100vw"
          quality={90}
          className="object-cover object-center"
          style={{ filter: "grayscale(1) contrast(1.1)" }}
        />
      </div>

      <div className="absolute inset-y-0 left-1/2 w-px bg-white/70" />

      {/* The photo is bright: darken it evenly, and more behind the text */}
      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.45),transparent_65%)]" />

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
        <p className="type-eyebrow text-white/80 mb-5">Decograph Interiors</p>

        <h2 className="leading-none mb-7 [text-shadow:0_2px_16px_rgba(0,0,0,0.5)]">
          <span className="type-display block text-white mb-2">From Vision</span>
          <span className="type-h1 block text-white">to Built Reality</span>
        </h2>

        <div className="w-10 h-px bg-white/60 mb-6" />

        <p className="type-body text-white/90 max-w-sm [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]">
          Every space begins as an idea. We transform your vision into a
          meticulously crafted environment — built to endure and inspire.
        </p>
      </div>
    </section>
  );
}
