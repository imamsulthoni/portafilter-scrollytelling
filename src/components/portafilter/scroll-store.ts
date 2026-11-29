import { create } from "zustand";

/**
 * Scroll state lives in a store, never in React state: the value changes on
 * every scroll frame and is read imperatively inside `useFrame`, so the 3D
 * scene never re-renders while the page scrolls.
 */
type ScrollState = {
  /** 0 at the top of the document, 1 at the bottom. */
  progress: number;
  /** Signed scroll velocity in px/frame, for optional motion accents. */
  velocity: number;
  set: (progress: number, velocity?: number) => void;
};

export const useScrollStore = create<ScrollState>()((set) => ({
  progress: 0,
  velocity: 0,
  set: (progress, velocity = 0) => set({ progress, velocity }),
}));
