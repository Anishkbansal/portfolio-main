import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Floating pearlescent glass bubbles (18 spheres)
function FloatingBubbles({ count = 18 }) {
  const groupRef = useRef();

  // Glass geometries
  const geometry = useMemo(() => new THREE.SphereGeometry(0.16, 32, 32), []);

  // Translucent refractive Bubble material
  const materials = useMemo(() => {
    return [
      new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF',
        roughness: 0.03,
        metalness: 0.05,
        transparent: true,
        transmission: 0.98, // Soap bubble look
        ior: 1.4,           // Soap bubble IOR
        thickness: 0.8,     // Thin wall refraction
        clearcoat: 1.0,
        clearcoatRoughness: 0.01,
        side: THREE.DoubleSide
      }),
      new THREE.MeshPhysicalMaterial({
        color: '#FFF2E6', // Warm amber pearl
        roughness: 0.06,
        metalness: 0.1,
        transparent: true,
        transmission: 0.94,
        ior: 1.45,
        thickness: 1.0,
        clearcoat: 0.9,
        side: THREE.DoubleSide
      }),
      new THREE.MeshPhysicalMaterial({
        color: '#E0F2FE', // Light sky blue pearl
        roughness: 0.04,
        metalness: 0.08,
        transparent: true,
        transmission: 0.96,
        ior: 1.42,
        thickness: 0.9,
        clearcoat: 1.0,
        side: THREE.DoubleSide
      })
    ];
  }, []);

  // Bubble coordinates & velocities (drifting upward)
  const bubblesData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: (Math.random() - 0.5) * 11,
        y: (Math.random() - 0.5) * 9,
        z: (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 0.004,
        vy: 0.006 + Math.random() * 0.008, // Drift upwards
        vz: (Math.random() - 0.5) * 0.004,
        scale: 0.7 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        materialIndex: Math.floor(Math.random() * 3)
      });
    }
    return data;
  }, [count]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (!groupRef.current) return;

    const mouseX = state.pointer.x * 5.0;
    const mouseY = state.pointer.y * 3.5;

    groupRef.current.children.forEach((mesh, index) => {
      const data = bubblesData[index];

      // Drift upward with horizontal sinusoidal sway
      data.y += data.vy;
      data.x += data.vx + Math.sin(time * 0.4 + data.phase) * 0.002;
      data.z += data.vz;

      // React to mouse proximity by gliding away
      const dx = data.x - mouseX;
      const dy = data.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 2.0) {
        const force = (2.0 - dist) * 0.005;
        data.x += (dx / (dist || 1)) * force;
        data.y += (dy / (dist || 1)) * force * 0.4;
      }

      // If bubble floats off top, reset to bottom
      if (data.y > 5.0) {
        data.y = -5.0;
        data.x = (Math.random() - 0.5) * 11;
        data.z = (Math.random() - 0.5) * 4;
      }

      mesh.position.set(data.x, data.y, data.z);
      mesh.scale.set(data.scale, data.scale, data.scale);
    });
  });

  return (
    <group ref={groupRef}>
      {bubblesData.map((data, index) => (
        <mesh
          key={index}
          geometry={geometry}
          material={materials[data.materialIndex]}
        />
      ))}
    </group>
  );
}

// Background white solar sparks
function LightSparkles({ count = 100 }) {
  const pointsRef = useRef();

  const [positions, speeds, phases] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const phs = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 2] = -2.0 - Math.random() * 3.0; // background depth
      spd[i] = 0.003 + Math.random() * 0.006;
      phs[i] = Math.random() * Math.PI * 2;
    }
    return [pos, spd, phs];
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();
    const posArr = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      posArr[i * 3 + 1] += speeds[i]; // float upwards
      posArr[i * 3] += Math.sin(time * 0.3 + phases[i]) * 0.001;

      if (posArr[i * 3 + 1] > 5.0) {
        posArr[i * 3 + 1] = -5.0;
        posArr[i * 3] = (Math.random() - 0.5) * 12;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#3B82F6"
        size={0.032}
        transparent
        opacity={0.5}
        sizeAttenuation
      />
    </points>
  );
}

export default function Light3D() {
  return (
    <>
      {/* High-intensity ambient clean light */}
      <ambientLight intensity={0.9} />

      {/* Warm sun rays from top-left */}
      <directionalLight position={[-5, 8, 4]} intensity={2.0} color="#FFF8F0" />
      
      {/* Soft blue secondary fill light */}
      <directionalLight position={[5, -5, 2]} intensity={0.5} color="#E0F2FE" />

      {/* Sparkles */}
      <LightSparkles count={120} />

      {/* Glass soap bubbles */}
      <FloatingBubbles count={16} />
    </>
  );
}
