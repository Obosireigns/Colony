"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { Color, type Group } from "three";
import { OrbCanvas } from "./OrbCanvas";
import { createRingPositions, createSpherePositions } from "./particles";
import { applyFlips, useSectionScroll } from "./use-section-scroll";

/* The canvas shows a little more than the ring, so nothing is cut off. */
const VIEW_SCALE = 1.3;
const FIELD_OF_VIEW = 35;
const CAMERA_DISTANCE =
  VIEW_SCALE / Math.tan((FIELD_OF_VIEW / 2) * (Math.PI / 180));

/* One full turn of the sphere takes about 75 seconds. */
const TURN_SPEED = (Math.PI * 2) / 75;

/** Reads a colour from tokens.css, so the 3D scene uses the same values. */
function readToken(name: string) {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(`--color-${name}`)
    .trim();
  return new Color(value);
}

/* Shaders are small programs the graphics card runs for every particle. This
   pair draws soft-edged round dots, darker at the top and paler at the bottom. */
const vertexShader = /* glsl */ `
  uniform float uSize;
  varying float vLight;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec4 view = viewMatrix * world;
    vLight = clamp(0.5 - world.y * 0.5, 0.0, 1.0);
    gl_PointSize = uSize * mix(0.7, 1.25, vLight) * (${CAMERA_DISTANCE.toFixed(4)} / -view.z);
    gl_Position = projectionMatrix * view;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uBottom;
  uniform float uOpacity;
  varying float vLight;

  void main() {
    float distance = length(gl_PointCoord - 0.5);
    float alpha = 1.0 - smoothstep(0.32, 0.5, distance);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(mix(uTop, uBottom, vLight), alpha * uOpacity);
    #include <colorspace_fragment>
  }
`;

function Particles({
  positions,
  opacity,
}: {
  positions: Float32Array;
  opacity: number;
}) {
  const height = useThree((state) => state.size.height);
  const pixelRatio = useThree((state) => state.viewport.dpr);
  const uniforms = useMemo(
    () => ({
      uTop: { value: readToken("primary-500") },
      /* H fades to an olive gold: amber mixed with the warning yellow. */
      uBottom: {
        value: readToken("primary-300").lerp(readToken("warning-500"), 0.5),
      },
      uOpacity: { value: opacity },
      uSize: { value: Math.max(height * 0.0031, 1.6) * pixelRatio },
    }),
    [height, opacity, pixelRatio],
  );

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <shaderMaterial
        key={uniforms.uSize.value}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

function Orb({ trackRef }: { trackRef: RefObject<HTMLElement | null> }) {
  const spherePositions = useMemo(() => createSpherePositions(), []);
  const ringPositions = useMemo(() => createRingPositions(), []);
  const sphereRef = useRef<Group>(null);
  const ringRef = useRef<Group>(null);
  const flips = useSectionScroll(trackRef);

  useFrame((_, delta) => {
    /* Capped so the sphere does not jump after a pause. */
    if (sphereRef.current) {
      sphereRef.current.rotation.y += Math.min(delta, 0.05) * TURN_SPEED;
    }
    if (ringRef.current) {
      applyFlips(ringRef.current.quaternion, flips.current);
    }
  });

  return (
    <>
      <group ref={sphereRef}>
        <Particles positions={spherePositions} opacity={0.6} />
      </group>
      <group ref={ringRef}>
        <Particles positions={ringPositions} opacity={0.7} />
      </group>
    </>
  );
}

interface OrbSceneProps {
  /** False while the orb is out of sight, which stops all drawing. */
  isActive: boolean;
  onReady: () => void;
  /** The sections that flip the ring as they slide in. */
  trackRef: RefObject<HTMLElement | null>;
}

export function OrbScene({ isActive, onReady, trackRef }: OrbSceneProps) {
  return (
    <OrbCanvas
      isActive={isActive}
      camera={{ fov: FIELD_OF_VIEW, position: [0, 0, CAMERA_DISTANCE] }}
      onReady={onReady}
    >
      <Orb trackRef={trackRef} />
    </OrbCanvas>
  );
}
