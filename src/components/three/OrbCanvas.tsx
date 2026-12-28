"use client";

import { createRoot, extend } from "@react-three/fiber";
import { useEffect, useRef, type ReactNode } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Group,
  Points,
  ShaderMaterial,
} from "three";

/* Only the parts the orb is made of. The ready-made <Canvas> brings the whole
   3D library along, which keeps a phone busy for a moment. */
extend({ BufferAttribute, BufferGeometry, Group, Points, ShaderMaterial });

interface OrbCanvasProps {
  /** False stops all drawing. */
  isActive: boolean;
  camera: { fov: number; position: [number, number, number] };
  onReady: () => void;
  /** The 3D objects. They are read once, when the canvas starts. */
  children: ReactNode;
}

/** A canvas that fills its box and draws the 3D objects inside. */
export function OrbCanvas({
  isActive,
  camera,
  onReady,
  children,
}: OrbCanvasProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const storeRef = useRef<ReturnType<ReturnType<typeof createRoot>["render"]>>(
    null,
  );
  const start = useRef({ isActive, camera, onReady, children });

  useEffect(() => {
    start.current = { isActive, camera, onReady, children };
    storeRef.current?.getState().setFrameloop(isActive ? "always" : "never");
  });

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const canvas = document.createElement("canvas");
    canvas.style.display = "block";
    box.append(canvas);
    const root = createRoot(canvas);
    let isStarted = false;
    let isGone = false;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width === 0 || height === 0) return;
      if (isStarted) {
        storeRef.current?.getState().setSize(width, height);
        return;
      }
      isStarted = true;
      root
        .configure({
          flat: true,
          dpr: [1, 2],
          frameloop: start.current.isActive ? "always" : "never",
          camera: start.current.camera,
          size: { width, height, top: 0, left: 0 },
          /* Wait one frame, so the picture is only swapped once there is a
             drawing. */
          onCreated: () =>
            requestAnimationFrame(() => {
              if (!isGone) start.current.onReady();
            }),
        })
        .then(() => {
          if (!isGone) storeRef.current = root.render(start.current.children);
        })
        /* No 3D after all: the still picture stays. */
        .catch(() => {});
    });
    observer.observe(box);

    return () => {
      isGone = true;
      observer.disconnect();
      storeRef.current = null;
      root.unmount();
      canvas.remove();
    };
  }, []);

  return <div ref={boxRef} className="size-full overflow-hidden" />;
}
