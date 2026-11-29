const SPECS = [
  { no: "01", name: "Basket", value: "58.0 mm · 433 perforations" },
  { no: "02", name: "Head", value: "68.0 mm OD · 32.0 mm" },
  { no: "03", name: "Neck", value: "15° rake · Ø19 → 13.5" },
  { no: "04", name: "Handle", value: "130.0 mm · black anodized" },
];

const STATS = [
  { label: "Dose", value: "18.0", unit: "g" },
  { label: "Yield", value: "36.0", unit: "g" },
  { label: "Time", value: "27", unit: "s" },
  { label: "Pressure", value: "9", unit: "bar" },
];

const SPEC_SHEET = [
  { label: "Bore", value: "58.0 mm" },
  { label: "Head OD", value: "68.0 mm" },
  { label: "Height", value: "32.0 mm" },
  { label: "Neck", value: "15° rake" },
  { label: "Handle", value: "130.0 mm" },
  { label: "Perforations", value: "433 × Ø0.8" },
  { label: "Body", value: "316L stainless" },
];

const NAV = [
  { index: "01", label: "Exploded", href: "#craft" },
  { index: "02", label: "Extraction", href: "#extraction" },
  { index: "03", label: "Spec", href: "#spec" },
];

function PortafilterGlyph({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        d="M5 5h14l-1.5 8h-11L5 5Zm3 8v3m8-3v3m-8 0h8m-6 0v3h4v-3"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SectionLabel({
  index,
  label,
  center = false,
}: {
  index: string;
  label: string;
  center?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 ${center ? "justify-center" : ""}`}
    >
      <span className="font-mono text-[10px] tracking-[0.2em] text-amber">
        {index}
      </span>
      <span className="h-px w-8 bg-line" />
      <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-mute">
        {label}
      </span>
    </div>
  );
}

function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line/70 bg-ink/70 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-6 px-5 md:h-16 md:px-10">
        <a
          href="#hero"
          className="group flex items-center gap-3"
          aria-label="58 mm bottomless — back to top"
        >
          <PortafilterGlyph className="h-4 w-4 text-silver transition-colors duration-300 group-hover:text-amber" />
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-silver">
            58 mm <span className="text-mute">/ bottomless</span>
          </span>
        </a>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Sections">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group flex items-baseline gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-mute transition-colors duration-300 hover:text-silver"
            >
              <span className="text-[8px] text-amber/70 transition-colors group-hover:text-amber">
                {item.index}
              </span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.24em] text-mute sm:inline">
            Precision espresso tooling
          </span>
          <a
            href="https://github.com/imamsulthoni/portafilter-scrollytelling"
            target="_blank"
            rel="noreferrer"
            aria-label="View source on GitHub"
            className="text-mute transition-colors hover:text-silver"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
              <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.68-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.75 2.02 3.86 1.54.1-.73.4-1.23.7-1.51-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.16-3-.12-.28-.5-1.42.11-2.96 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.16 1.78 1.16 3 0 4.29-2.61 5.23-5.1 5.5.4.35.75 1.02.75 2.06V22c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}

function SectionRail() {
  return (
    <div className="pointer-events-none fixed right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-3 md:flex">
      <span className="font-mono text-[9px] tracking-[0.3em] text-mute">
        SCROLL
      </span>
      <div className="relative h-28 w-px bg-line">
        <div
          data-progress-fill
          className="absolute inset-x-0 top-0 h-full origin-top scale-y-0 bg-amber"
        />
      </div>
      <span className="font-mono text-[9px] tracking-[0.3em] text-mute">
        04
      </span>
    </div>
  );
}

function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden px-5 pb-7 pt-24 md:px-10 md:pb-9 md:pt-28"
    >
      <h1 className="sr-only">
        58 mm bottomless espresso portafilter — concept study
      </h1>

      <div className="relative z-20 flex items-start justify-between gap-6 font-mono text-[10px] uppercase tracking-[0.26em] text-mute">
        <p data-reveal>Precision espresso tooling</p>
        <p data-reveal className="hidden text-right sm:block">
          Concept study
          <br />
          2026 / 01
        </p>
      </div>

      <div
        aria-hidden
        data-hero-type
        className="pointer-events-none absolute inset-0 z-10"
      >
        <span className="absolute inset-x-5 top-[15vh] block text-[clamp(3.1rem,13vw,13.5rem)] md:text-[clamp(3.4rem,14.5vw,13.5rem)] font-medium leading-[0.78] tracking-[-0.055em] text-silver md:inset-x-10">
          58 MM
        </span>
        <span className="text-stroke absolute inset-x-5 bottom-[24vh] block text-right text-[clamp(3.1rem,13vw,13.5rem)] md:text-[clamp(3.4rem,14.5vw,13.5rem)] font-medium leading-[0.78] tracking-[-0.055em] md:bottom-[12vh] md:inset-x-10">
          BOTTOMLESS
        </span>
      </div>

      <div className="relative z-20 grid grid-cols-1 items-end gap-5 border-t border-line pt-5 sm:grid-cols-[1fr_auto_1fr]">
        <p data-reveal className="max-w-xs text-xs leading-relaxed text-mute">
          A 58 mm bottomless portafilter machined for clarity. No spouts, no
          hiding — just the basket, the light, and the shot.
        </p>

        <a
          data-reveal
          href="#craft"
          className="group flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-silver/80 transition-colors duration-300 hover:text-amber"
        >
          Scroll to explore
          <span className="relative block h-6 w-px overflow-hidden bg-line">
            <span className="absolute inset-x-0 top-0 h-2 animate-[scrollCue_1.8s_ease-in-out_infinite] bg-amber" />
          </span>
        </a>

        <p
          data-reveal
          className="hidden text-right font-mono text-[10px] uppercase leading-relaxed tracking-[0.22em] text-mute sm:block"
        >
          Spec / 58.0 mm
          <br />
          Material / 316L
        </p>
      </div>
    </section>
  );
}

function Craft() {
  return (
    <section
      id="craft"
      className="relative min-h-screen px-5 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto grid w-full max-w-[1440px] gap-14 md:grid-cols-[minmax(0,27rem)_1fr] md:gap-24">
        <div>
          <SectionLabel index="02" label="Exploded" />

          <h2
            data-reveal
            className="mt-7 text-[clamp(2.4rem,4.6vw,4.4rem)] font-medium leading-[0.94] tracking-[-0.045em]"
          >
            Every part
            <br />
            <span className="text-mute">has a reason.</span>
          </h2>

          <p
            data-reveal
            className="mt-7 max-w-sm text-sm leading-relaxed text-mute"
          >
            The basket is the last thing between water and coffee — so we
            removed everything else. A machined head, a 15° neck, and a handle
            balanced to sit in the hand like a pen.
          </p>

          <dl className="mt-12 border-t border-line">
            {SPECS.map((item) => (
              <div
                key={item.no}
                data-reveal
                className="grid grid-cols-[2.2rem_1fr_auto] items-baseline gap-4 border-b border-line py-4"
              >
                <dt className="font-mono text-[10px] tracking-[0.2em] text-amber">
                  {item.no}
                </dt>
                <dt className="text-[11px] uppercase tracking-[0.22em] text-silver/90">
                  {item.name}
                </dt>
                <dd className="text-right font-mono text-[10px] tracking-[0.14em] text-mute">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Extraction() {
  return (
    <section
      id="extraction"
      className="relative flex min-h-screen flex-col justify-end px-5 pb-10 pt-28 md:px-10 md:pb-14"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-ink via-ink/90 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px]">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between md:gap-16">
          <div className="max-w-xl">
            <SectionLabel index="03" label="Extraction" />

            <h2
              data-reveal
              className="mt-6 text-[clamp(2.6rem,5.6vw,5.2rem)] font-medium leading-[0.9] tracking-[-0.05em]"
            >
              Nothing to hide
              <br />
              <span className="text-amber">behind a spout.</span>
            </h2>

            <p
              data-reveal
              className="mt-6 max-w-md text-sm leading-relaxed text-mute"
            >
              The bottomless basket shows the truth — channelling, blonding, an
              uneven tamp. Dial in what you can actually see, then taste the
              difference.
            </p>
          </div>

          <dl className="grid shrink-0 grid-cols-2 gap-x-10 gap-y-6 md:grid-cols-4 md:gap-x-12">
            {STATS.map((stat) => (
              <div key={stat.label} data-reveal>
                <dt className="font-mono text-[9px] uppercase tracking-[0.24em] text-mute">
                  {stat.label}
                </dt>
                <dd className="mt-2 text-2xl font-medium tracking-tight text-silver">
                  {stat.value}
                  <span className="ml-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mute">
                    {stat.unit}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Spec() {
  return (
    <section
      id="spec"
      className="relative flex min-h-screen flex-col justify-center px-5 pb-24 pt-24 md:px-10 md:pb-32 md:pt-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_50%,rgba(13,14,16,0.96)_0%,rgba(13,14,16,0.72)_70%,rgba(13,14,16,0.9)_100%)] md:bg-[radial-gradient(ellipse_46%_52%_at_50%_52%,rgba(13,14,16,0.9)_0%,rgba(13,14,16,0.45)_64%,rgba(13,14,16,0.8)_100%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
        <SectionLabel index="04" label="Spec" center />

        <h2
          data-reveal
          className="mt-7 text-[clamp(2.6rem,7vw,6rem)] font-medium leading-[0.88] tracking-[-0.055em]"
        >
          Read the
          <br />
          <span className="text-amber">numbers.</span>
        </h2>

        <p
          data-reveal
          className="mx-auto mt-7 max-w-md text-sm leading-relaxed text-mute"
        >
          Every dimension, tolerance and material is documented. Download the
          CAD and measure it against your own basket — or open the mesh and
          count the perforations.
        </p>

        <div
          data-reveal
          className="mt-9 flex flex-wrap items-center justify-center gap-3"
        >
          <a
            href="/models/portafilter.step"
            download
            className="group inline-flex items-center gap-4 border border-line px-6 py-4 font-mono text-[10px] uppercase tracking-[0.28em] text-silver transition-colors duration-300 hover:border-amber hover:bg-amber hover:text-ink"
          >
            Download CAD (.STEP)
            <span className="transition-transform duration-300 group-hover:translate-y-0.5">
              ↓
            </span>
          </a>
          <a
            href="/models/portafilter.glb"
            download
            className="inline-flex items-center border border-transparent px-2 py-4 font-mono text-[10px] uppercase tracking-[0.28em] text-mute underline-offset-4 transition-colors duration-300 hover:text-silver hover:underline"
          >
            Mesh (.GLB)
          </a>
        </div>

        <dl
          data-reveal
          className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-line pt-8 text-left md:grid-cols-4"
        >
          {SPEC_SHEET.map((item) => (
            <div key={item.label}>
              <dt className="font-mono text-[9px] uppercase tracking-[0.24em] text-mute">
                {item.label}
              </dt>
              <dd className="mt-2 font-mono text-[11px] tracking-[0.12em] text-silver/90">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <footer className="absolute inset-x-0 bottom-0 flex flex-col gap-2 border-t border-line px-5 py-4 font-mono text-[9px] uppercase tracking-[0.24em] text-mute sm:flex-row sm:items-center sm:justify-between md:px-10">
        <span>58 mm bottomless — concept study</span>
        <span className="hidden sm:block">23,816 triangles / 5 parts</span>
        <span>CAD · STEP + GLB</span>
      </footer>
    </section>
  );
}

export { Header, Hero, Craft, Extraction, Spec, SectionRail };
