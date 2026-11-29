import { lazy, Suspense, useEffect, useState } from "react";
import SmoothScroll from "./SmoothScroll";
import {
  Craft,
  Extraction,
  Header,
  Hero,
  SectionRail,
  Spec,
} from "./Sections";

const Scene = lazy(() => import("./Scene"));

export default function PortafilterLanding() {
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setSceneReady(true), 250);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div className="relative min-h-screen bg-ink text-silver">
      <div className="fixed inset-0 z-0">
        {sceneReady && (
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        )}
      </div>

      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[1] bg-[radial-gradient(120%_90%_at_50%_45%,transparent_35%,rgba(6,7,8,0.55)_100%)]"
      />

      <SmoothScroll />
      <SectionRail />

      <div className="relative z-10">
        <Header />
        <main>
          <Hero />
          <Craft />
          <Extraction />
          <Spec />
        </main>
      </div>

      <div className="grain" aria-hidden />
    </div>
  );
}
