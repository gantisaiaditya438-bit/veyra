"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const NODE_COUNT = 54;
const RADIUS = 2.05;
const EDGE_THRESHOLD = 1.24;

interface NetworkGeometryData {
  nodePositions: Array<[number, number, number]>;
  nodeColors: string[];
  nodeRadii: number[];
  edgeGeometry: THREE.BufferGeometry;
  satelliteAngles: Array<{ radius: number; tiltX: number; tiltZ: number; speed: number; phase: number; color: string }>;
}

function buildNetworkData(): NetworkGeometryData {
  const nodePositions: Array<[number, number, number]> = [];
  const nodeColors: string[] = [];
  const nodeRadii: number[] = [];

  // Golden-ratio Fibonacci sphere distribution for balanced organic elegance
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < NODE_COUNT; i++) {
    const y = 1 - (i / (NODE_COUNT - 1)) * 2;
    const ringRadius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const layerScale = i % 5 === 0 ? 1.07 : i % 3 === 0 ? 0.94 : 1.0;

    const x = Math.cos(theta) * ringRadius * RADIUS * layerScale;
    const z = Math.sin(theta) * ringRadius * RADIUS * layerScale;
    const py = y * RADIUS * layerScale;

    nodePositions.push([x, py, z]);

    if (i % 6 === 0) {
      nodeColors.push("#54E5FF");
      nodeRadii.push(0.068);
    } else if (i % 5 === 0) {
      nodeColors.push("#8B5CF6");
      nodeRadii.push(0.062);
    } else if (i % 2 === 0) {
      nodeColors.push("#7DD3FC");
      nodeRadii.push(0.036);
    } else {
      nodeColors.push("#A78BFA");
      nodeRadii.push(0.032);
    }
  }

  const linePositions: number[] = [];
  const lineColors: number[] = [];
  const cCyan = new THREE.Color("#54E5FF");
  const cViolet = new THREE.Color("#8B5CF6");

  for (let i = 0; i < nodePositions.length; i++) {
    const [ax, ay, az] = nodePositions[i];
    let connections = 0;
    for (let j = i + 1; j < nodePositions.length; j++) {
      if (connections >= 4) break;
      const [bx, by, bz] = nodePositions[j];
      const dx = ax - bx;
      const dy = ay - by;
      const dz = az - bz;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < EDGE_THRESHOLD) {
        linePositions.push(ax, ay, az, bx, by, bz);
        const aColor = i % 2 === 0 ? cCyan : cViolet;
        const bColor = j % 2 === 0 ? cViolet : cCyan;
        lineColors.push(
          aColor.r,
          aColor.g,
          aColor.b,
          bColor.r,
          bColor.g,
          bColor.b
        );
        connections++;
      }
    }
  }

  const edgeGeometry = new THREE.BufferGeometry();
  edgeGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(linePositions, 3)
  );
  edgeGeometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(lineColors, 3)
  );

  const satelliteAngles = [
    { radius: 2.72, tiltX: 1.18, tiltZ: 0.25, speed: 0.28, phase: 0.2, color: "#54E5FF" },
    { radius: 2.72, tiltX: 1.18, tiltZ: 0.25, speed: 0.28, phase: 3.4, color: "#9FEFFF" },
    { radius: 3.05, tiltX: -0.78, tiltZ: 0.58, speed: -0.2, phase: 1.4, color: "#8B5CF6" },
    { radius: 2.48, tiltX: 0.35, tiltZ: -0.92, speed: 0.24, phase: 4.5, color: "#C4B5FD" },
  ];

  return {
    nodePositions,
    nodeColors,
    nodeRadii,
    edgeGeometry,
    satelliteAngles,
  };
}

function NetworkOrb({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const rootRef = useRef<THREE.Group>(null);
  const ringOneRef = useRef<THREE.Mesh>(null);
  const ringTwoRef = useRef<THREE.Mesh>(null);
  const ringThreeRef = useRef<THREE.Mesh>(null);
  const satRefs = useRef<Array<THREE.Mesh | null>>([]);
  const coreRef = useRef<THREE.Mesh>(null);

  const data = useMemo(() => buildNetworkData(), []);
  const elapsedRef = useRef(0);

  useEffect(() => {
    return () => {
      data.edgeGeometry.dispose();
    };
  }, [data.edgeGeometry]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;

    if (rootRef.current) {
      rootRef.current.rotation.y += dt * 0.11;
      const targetRotX = pointer.current.y * 0.22;
      const targetRotZ = -pointer.current.x * 0.14;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        0.045
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        targetRotZ,
        0.045
      );
      rootRef.current.position.y = Math.sin(t * 0.55) * 0.08;
    }

    if (ringOneRef.current) {
      ringOneRef.current.rotation.z += dt * 0.08;
    }
    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.z -= dt * 0.06;
    }
    if (ringThreeRef.current) {
      ringThreeRef.current.rotation.y += dt * 0.05;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y -= dt * 0.09;
      coreRef.current.rotation.x += dt * 0.04;
    }

    data.satelliteAngles.forEach((sat, idx) => {
      const mesh = satRefs.current[idx];
      if (!mesh) return;
      const angle = sat.phase + t * sat.speed;
      const localX = Math.cos(angle) * sat.radius;
      const localY = Math.sin(angle) * sat.radius;
      const v = new THREE.Vector3(localX, localY, 0);
      v.applyEuler(new THREE.Euler(sat.tiltX, 0, sat.tiltZ));
      mesh.position.copy(v);
    });
  });

  return (
    <group ref={rootRef}>
      {/* Subtle architectural core sphere */}
      <mesh>
        <sphereGeometry args={[1.05, 32, 32]} />
        <meshStandardMaterial
          color="#0F172A"
          emissive="#1B2A4A"
          emissiveIntensity={0.45}
          transparent
          opacity={0.42}
          roughness={0.35}
          metalness={0.65}
        />
      </mesh>

      {/* Delicate wireframe geodesic core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.45, 1]} />
        <meshBasicMaterial
          color="#54E5FF"
          wireframe
          transparent
          opacity={0.1}
        />
      </mesh>

      {/* Connecting edges */}
      <lineSegments geometry={data.edgeGeometry}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.34}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Glowing network nodes */}
      {data.nodePositions.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[data.nodeRadii[idx], 12, 12]} />
          <meshStandardMaterial
            color={data.nodeColors[idx]}
            emissive={data.nodeColors[idx]}
            emissiveIntensity={idx % 5 === 0 || idx % 6 === 0 ? 1.8 : 1.0}
            roughness={0.2}
            metalness={0.3}
          />
        </mesh>
      ))}

      {/* Orbital rings */}
      <mesh ref={ringOneRef} rotation={[1.18, 0, 0.25]}>
        <torusGeometry args={[2.72, 0.009, 12, 128]} />
        <meshBasicMaterial color="#54E5FF" transparent opacity={0.38} />
      </mesh>

      <mesh ref={ringTwoRef} rotation={[-0.78, 0, 0.58]}>
        <torusGeometry args={[3.05, 0.008, 12, 128]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.32} />
      </mesh>

      <mesh ref={ringThreeRef} rotation={[0.35, 0, -0.92]}>
        <torusGeometry args={[2.48, 0.006, 12, 128]} />
        <meshBasicMaterial color="#93C5FD" transparent opacity={0.2} />
      </mesh>

      {/* Subtle orbiting satellite nodes */}
      {data.satelliteAngles.map((sat, idx) => (
        <mesh
          key={`sat-${idx}`}
          ref={(el) => {
            satRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial
            color={sat.color}
            emissive={sat.color}
            emissiveIntensity={2.0}
          />
        </mesh>
      ))}
    </group>
  );
}

interface NetworkSceneProps {
  pointer: React.MutableRefObject<{ x: number; y: number }>;
  isCompact: boolean;
}

export default function NetworkScene({ pointer, isCompact }: NetworkSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, isCompact ? 8.1 : 7.1], fov: 44 }}
      dpr={isCompact ? [1, 1.35] : [1, 1.75]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      className="h-full w-full"
      aria-label="Interactive 3D visualization of the VEYRA professional experience network"
    >
      <ambientLight intensity={0.45} />
      <pointLight position={[5, 4, 5]} intensity={22} color="#54E5FF" distance={18} />
      <pointLight position={[-5, -3, 3]} intensity={18} color="#8B5CF6" distance={18} />
      <directionalLight position={[0, 6, -4]} intensity={1.1} color="#E0F2FE" />
      <NetworkOrb pointer={pointer} />
    </Canvas>
  );
}
