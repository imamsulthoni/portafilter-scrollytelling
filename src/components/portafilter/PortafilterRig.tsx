import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useScrollStore } from "./scroll-store";

const MODEL_URL = "/models/portafilter.glb";

/** Resting yaw of the whole assembly: gives the hero its diagonal. */
const BASE_YAW = -0.38;

const DEG = Math.PI / 180;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (t: number) => t * t * (3 - 2 * t);
const range = (value: number, from: number, to: number) =>
  clamp01((value - from) / (to - from));
const lerp = THREE.MathUtils.lerp;

type CameraKey = {
  at: number;
  target: [number, number, number];
  radius: number;
  theta: number;
  phi: number;
};

/**
 * Camera choreography, keyed to page progress (4 sections -> 0 … 1).
 * radius/theta/phi are spherical coordinates around `target`, so the camera
 * arcs around the product instead of cutting through it.
 */
const CAMERA_KEYS: CameraKey[] = [
  // Hero: three-quarter view from above, product low in frame under the type.
  { at: 0.0, target: [0, 0.1, 0.02], radius: 1.95, theta: 34, phi: 31 },
  { at: 0.22, target: [0, 0.1, 0.02], radius: 1.95, theta: 34, phi: 31 },
  // Craft: pull back for the exploded view.
  { at: 0.36, target: [0, -0.02, 0.04], radius: 2.55, theta: 24, phi: 8 },
  { at: 0.46, target: [0, -0.02, 0.04], radius: 2.55, theta: 24, phi: 8 },
  // Extraction: swing down and in, through the open bottom of the basket.
  { at: 0.58, target: [0, -0.03, -0.2], radius: 1.05, theta: 10, phi: -18 },
  { at: 0.68, target: [0, -0.05, -0.3455], radius: 0.62, theta: 10, phi: -66 },
  { at: 0.78, target: [0, -0.05, -0.3455], radius: 0.62, theta: 10, phi: -66 },
  // Visit: pull all the way back out, slow rotation in the dark.
  { at: 0.9, target: [0, 0.02, 0.02], radius: 2.35, theta: 22, phi: 22 },
  { at: 1.0, target: [0, 0.02, 0.02], radius: 2.35, theta: 22, phi: 22 },
];

function sampleCamera(progress: number) {
  const first = CAMERA_KEYS[0];
  if (progress <= first.at) return first;

  for (let i = 1; i < CAMERA_KEYS.length; i += 1) {
    const to = CAMERA_KEYS[i];
    if (progress <= to.at) {
      const from = CAMERA_KEYS[i - 1];
      const t = smooth((progress - from.at) / (to.at - from.at));
      return {
        at: progress,
        target: [
          lerp(from.target[0], to.target[0], t),
          lerp(from.target[1], to.target[1], t),
          lerp(from.target[2], to.target[2], t),
        ] as [number, number, number],
        radius: lerp(from.radius, to.radius, t),
        theta: lerp(from.theta, to.theta, t),
        phi: lerp(from.phi, to.phi, t),
      };
    }
  }

  return CAMERA_KEYS[CAMERA_KEYS.length - 1];
}

type PartState = {
  basket: THREE.Object3D;
  neck: THREE.Object3D;
  handle: THREE.Object3D;
  cap: THREE.Object3D;
  basketBase: THREE.Vector3;
  neckBase: THREE.Vector3;
  handleBase: THREE.Vector3;
  capBase: THREE.Vector3;
  /** Parent-space direction the handle points in (away from the neck). */
  handleAxis: THREE.Vector3;
  /** Parent-space direction the neck points in (same rake as the handle). */
  neckAxis: THREE.Vector3;
  /** Parent-space direction that is world up (the glTF root is rotated -90° on X). */
  upAxis: THREE.Vector3;
};

export function PortafilterRig() {
  const gltf = useGLTF(MODEL_URL);
  const camera = useThree((state) => state.camera);

  const rig = useRef<THREE.Group>(null!);
  const idle = useRef<THREE.Group>(null!);
  const glow = useRef<THREE.PointLight>(null!);
  const cursorLight = useRef<THREE.PointLight>(null!);

  const pointer = useRef({ x: 0, y: 0 });
  const spin = useRef(0);
  const intro = useRef(0);
  const introOffset = useRef(0);
  const lookAt = useRef(new THREE.Vector3(0, 0.1, 0.02));
  const desiredTarget = useRef(new THREE.Vector3());
  const desiredPosition = useRef(new THREE.Vector3());

  // Fit the assembly so its longest side is exactly 1 unit, centred on the origin.
  const model = useMemo(() => {
    const root = gltf.scene;
    const basket = root.getObjectByName("filter_basket");
    const neck = root.getObjectByName("neck_collar");
    const handle = root.getObjectByName("handle_body");
    const cap = root.getObjectByName("end_cap");

    if (!basket || !neck || !handle || !cap) {
      console.warn("[Portafilter] model nodes missing from", MODEL_URL);
    }

    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Part transforms live under the glTF root node, which is rotated -90° on X.
    const partParent = basket?.parent ?? root;
    partParent.updateWorldMatrix(true, false);
    const parentQuaternion = partParent
      .getWorldQuaternion(new THREE.Quaternion())
      .invert();

    const parts: PartState = {
      basket: basket ?? new THREE.Object3D(),
      neck: neck ?? new THREE.Object3D(),
      handle: handle ?? new THREE.Object3D(),
      cap: cap ?? new THREE.Object3D(),
      basketBase: basket?.position.clone() ?? new THREE.Vector3(),
      neckBase: neck?.position.clone() ?? new THREE.Vector3(),
      handleBase: handle?.position.clone() ?? new THREE.Vector3(),
      capBase: cap?.position.clone() ?? new THREE.Vector3(),
      handleAxis: new THREE.Vector3(0, 1, 0)
        .applyQuaternion(handle?.quaternion ?? new THREE.Quaternion())
        .normalize()
        .negate(),
      neckAxis: new THREE.Vector3(0, 1, 0)
        .applyQuaternion(neck?.quaternion ?? new THREE.Quaternion())
        .normalize()
        .negate(),
      upAxis: new THREE.Vector3(0, 1, 0)
        .applyQuaternion(parentQuaternion)
        .normalize(),
    };

    return {
      ...parts,
      root,
      scale: 1 / Math.max(size.x, size.y, size.z),
      center,
    };
  }, [gltf]);

  // Brushed steel reads better with a little more environment than the scene default.
  useEffect(() => {
    model.root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      const materials = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const material of materials) {
        const standard = material as THREE.MeshStandardMaterial;
        if (!standard.isMeshStandardMaterial) continue;
        standard.envMapIntensity = standard.metalness > 0.5 ? 1.6 : 1.05;
        standard.needsUpdate = true;
      }
    });
  }, [model]);

  // Cursor tilt. A window listener keeps it working even though the canvas
  // sits behind the page content and never receives pointer events itself.
  useEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    const onPointerLeave = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

// Start on the hero framing instead of flying in from the default camera.
  useEffect(() => {
    const key = CAMERA_KEYS[0];
    const theta = key.theta * DEG;
    const phi = key.phi * DEG;
    const target = new THREE.Vector3(...key.target);

    camera.position.set(
      target.x + key.radius * Math.cos(phi) * Math.sin(theta),
      target.y + key.radius * Math.sin(phi),
      target.z + key.radius * Math.cos(phi) * Math.cos(theta),
    );
    lookAt.current.copy(target);
    camera.lookAt(target);
  }, [camera]);

  useFrame((state, delta) => {
    const progress = useScrollStore.getState().progress;
    const time = state.clock.elapsedTime;
    const aspect = state.size.width / Math.max(1, state.size.height);

    /* ---------- choreography ------------------------------------------- */

    // Entrance: rise + fade over ~0.6 s once the frame loop starts (the model
    // only mounts after the HDR is ready, so this runs exactly on first show).
    if (intro.current < 1) {
      intro.current = Math.min(1, intro.current + delta / 0.6);
      const e = smooth(intro.current);
      introOffset.current = (1 - e) * 0.22;
      model.root.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        const materials = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        for (const material of materials) {
          if (!material.transparent) {
            material.transparent = true;
          }
          material.opacity = e;
        }
      });
    }

    // Hero: slide right as the first section leaves.
    const slideIn = smooth(range(progress, 0.03, 0.2));
    const slideOut = smooth(range(progress, 0.4, 0.5));
    const slide =
      slideIn * (1 - slideOut) * (aspect < 0.9 ? 0.14 : 0.38);

    // Craft: explode out, then reassemble exactly.
    // Staggered: basket, then handle, then neck, then the end cap comes loose.
    const explodeOut = smooth(range(progress, 0.47, 0.59));
    const retract = 1 - explodeOut;
    const basketOut = smooth(range(progress, 0.24, 0.36)) * retract;
    const handleOut = smooth(range(progress, 0.26, 0.38)) * retract;
    const neckOut = smooth(range(progress, 0.29, 0.41)) * retract;
    const capOut = smooth(range(progress, 0.32, 0.44)) * retract;

    // Visit: slow rotation behind the CTA.
    const finale = smooth(range(progress, 0.78, 0.92));
    spin.current += delta * 0.16 * finale;

    const yaw = BASE_YAW + spin.current;
    rig.current.position.x = slide + finale * 0.5;
    rig.current.rotation.y = yaw;

    // Basket lifts along world Y; neck, handle and cap withdraw along their own
    // axis. Units are the GLB's own (millimetres), scaled by the wrapper.
    model.basket.position
      .copy(model.basketBase)
      .addScaledVector(model.upAxis, basketOut * 55);
    model.neck.position
      .copy(model.neckBase)
      .addScaledVector(model.neckAxis, neckOut * 22);
    model.handle.position
      .copy(model.handleBase)
      .addScaledVector(model.handleAxis, handleOut * 45);
    model.cap.position
      .copy(model.capBase)
      .addScaledVector(model.handleAxis, handleOut * 45 + capOut * 18);

    /* ---------- idle float + cursor tilt -------------------------------- */

    const macro =
      smooth(range(progress, 0.52, 0.68)) *
      (1 - smooth(range(progress, 0.78, 0.9)));
    const tilt = 1 - 0.55 * macro;

    idle.current.position.x = lerp(
      idle.current.position.x,
      pointer.current.x * 0.035 * tilt,
      0.1,
    );
    idle.current.position.y = lerp(
      idle.current.position.y,
      Math.sin(time * 0.7) * 0.014 * (1 - 0.5 * macro) +
        pointer.current.y * 0.022 * tilt +
        introOffset.current,
      0.1,
    );
    idle.current.rotation.x = lerp(
      idle.current.rotation.x,
      pointer.current.y * 0.24 * tilt,
      0.1,
    );
    idle.current.rotation.z = lerp(
      idle.current.rotation.z,
      -pointer.current.x * 0.24 * tilt,
      0.1,
    );
    idle.current.rotation.y = lerp(
      idle.current.rotation.y,
      pointer.current.x * 0.1 + Math.sin(time * 0.35) * 0.015,
      0.08,
    );

    // A soft light that rides with the cursor, so the brushed steel answers it.
    cursorLight.current.position
      .set(
        pointer.current.x * 0.55,
        0.25 + pointer.current.y * 0.4,
        -0.55,
      )
      .applyMatrix4(camera.matrixWorld);
    cursorLight.current.intensity = lerp(
      cursorLight.current.intensity,
      4.6 * (1 - 0.72 * macro),
      0.08,
    );

    // Warm glow living just under the basket, brightest in the macro shot.
    glow.current.intensity = lerp(
      glow.current.intensity,
      0.5 + 9 * macro,
      0.08,
    );

    /* ---------- camera -------------------------------------------------- */

    const key = sampleCamera(progress);
    const portrait = clamp01((1.25 - aspect) / 0.55);
    const radius = key.radius * (1 + 0.95 * portrait);
    const roll = -0.55 * portrait;

    const cosYaw = Math.cos(yaw);
    const sinYaw = Math.sin(yaw);
    desiredTarget.current.set(
      key.target[0] * cosYaw + key.target[2] * sinYaw,
      key.target[1],
      -key.target[0] * sinYaw + key.target[2] * cosYaw,
    );

    const theta = key.theta * DEG;
    const phi = key.phi * DEG;
    const cosPhi = Math.cos(phi);
    desiredPosition.current.set(
      desiredTarget.current.x + radius * cosPhi * Math.sin(theta),
      desiredTarget.current.y + radius * Math.sin(phi),
      desiredTarget.current.z + radius * cosPhi * Math.cos(theta),
    );

    const damp = 1 - Math.exp(-7 * delta);
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.position.lerp(desiredPosition.current, damp);
    lookAt.current.lerp(desiredTarget.current, damp);
    camera.lookAt(lookAt.current);
  });

  return (
    <>
      <pointLight
        ref={cursorLight}
        color="#F2F0EA"
        intensity={0}
        distance={3}
        decay={2}
      />
      <group ref={rig}>
      <pointLight
        ref={glow}
        position={[0, -0.11, -0.3455]}
        color="#C87D4B"
        intensity={0.5}
        distance={1.4}
        decay={2}
      />
      <group ref={idle}>
        <group scale={model.scale}>
          <group
            position={[-model.center.x, -model.center.y, -model.center.z]}
          >
            <primitive object={model.root} />
          </group>
        </group>
      </group>
      </group>
    </>
  );
}

useGLTF.preload(MODEL_URL);
