import {
  Component,
  Suspense,
  useRef,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { PortafilterRig } from "./PortafilterRig";
import { useScrollStore } from "./scroll-store";

const lerp = THREE.MathUtils.lerp;
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (t: number) => t * t * (3 - 2 * t);
const range = (value: number, from: number, to: number) =>
  clamp01((value - from) / (to - from));

const AMBER_REST = new THREE.Vector3(-2.4, 0.9, -2.2);
const AMBER_BASKET = new THREE.Vector3(0.35, -2.6, 0.6);

/**
 * The HDR preset is fetched at runtime; if that request fails the product
 * should still render, so the environment is isolated behind a boundary.
 */
class EnvironmentBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("[Portafilter] studio environment unavailable", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Lights() {
  const silver = useRef<THREE.DirectionalLight>(null!);
  const amber = useRef<THREE.DirectionalLight>(null!);
  const key = useRef<THREE.DirectionalLight>(null!);

  useFrame(() => {
    const progress = useScrollStore.getState().progress;

    const craft = smooth(range(progress, 0.22, 0.4));
    const macro =
      smooth(range(progress, 0.5, 0.66)) *
      (1 - smooth(range(progress, 0.78, 0.92)));
    const finale = smooth(range(progress, 0.78, 0.94));

    // Silver dominates the hero, then hands over to warm amber.
    silver.current.intensity =
      lerp(lerp(3.2, 2.4, craft), 0.7, macro) + 0.5 * finale;
    amber.current.intensity =
      lerp(lerp(0.45, 1.1, craft), 5.2, macro) + 0.35 * finale;
    key.current.intensity = lerp(0.7, 0.25, macro);

    amber.current.position.lerpVectors(AMBER_REST, AMBER_BASKET, macro);
  });

  return (
    <>
      <ambientLight intensity={0.06} />
      <directionalLight
        ref={key}
        position={[-1.8, 2.6, 2.8]}
        intensity={0.7}
        color="#ffffff"
      />
      <directionalLight
        ref={silver}
        position={[2.6, 3.4, -1.6]}
        intensity={3.2}
        color="#E4E6EB"
      />
      <directionalLight
        ref={amber}
        position={[-2.4, 0.9, -2.2]}
        intensity={0.45}
        color="#C87D4B"
      />
    </>
  );
}

export default function Scene() {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0.93, 1.1, 1.4], fov: 35, near: 0.01, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      {/* One gate: the model renders only after the local HDR has loaded, so
          the metal never shows without its reflections. */}
      <EnvironmentBoundary>
        <Suspense fallback={null}>
          <Environment
            files="/hdri/studio_small_1k.hdr"
            environmentIntensity={0.4}
          />
          <Lights />
          <PortafilterRig />
        </Suspense>
      </EnvironmentBoundary>
    </Canvas>
  );
}
