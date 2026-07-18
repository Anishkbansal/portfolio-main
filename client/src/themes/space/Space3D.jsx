import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Refractive Glass Shards using physical materials
function FloatingGlassCrystals({ count = 16, shockwavesRef, isMouseDownRef }) {
  const groupRef = useRef();

  // Glass geometries
  const geometries = useMemo(() => {
    return [
      new THREE.OctahedronGeometry(0.24, 0), // Crystal diamond shape
      new THREE.IcosahedronGeometry(0.2, 0),   // Complex shard shape
      new THREE.ConeGeometry(0.18, 0.38, 4)  // Pyramidal shard
    ];
  }, []);

  // Translucent, highly refractive Glass material
  const materials = useMemo(() => {
    return [
      new THREE.MeshPhysicalMaterial({
        color: '#FFFFFF', // Pure crystal glass
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        transmission: 0.96, // Refractive transparency
        ior: 1.52,          // Index of refraction of glass
        thickness: 1.5,     // Light refraction bending thickness
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        side: THREE.DoubleSide
      }),
      new THREE.MeshPhysicalMaterial({
        color: '#E5E7EB', // Slate Silver tint
        roughness: 0.1,
        metalness: 0.1,
        transparent: true,
        transmission: 0.92,
        ior: 1.5,
        thickness: 1.2,
        clearcoat: 0.8,
        side: THREE.DoubleSide
      }),
      new THREE.MeshPhysicalMaterial({
        color: '#D1D5DB', // Muted Gray glass tint
        roughness: 0.06,
        metalness: 0.08,
        transparent: true,
        transmission: 0.94,
        ior: 1.55,
        thickness: 1.4,
        clearcoat: 1.0,
        side: THREE.DoubleSide
      })
    ];
  }, []);

  // Shard simulation positions, speeds, rotations
  const shardsData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      const vrxRest = (Math.random() - 0.5) * 0.015;
      const vryRest = (Math.random() - 0.5) * 0.015;
      const vrzRest = (Math.random() - 0.5) * 0.015;
      data.push({
        x: (Math.random() - 0.5) * 11,
        y: (Math.random() - 0.5) * 8,
        z: (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 0.003,
        vy: (Math.random() - 0.5) * 0.003,
        vz: (Math.random() - 0.5) * 0.003,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: vrxRest,
        vry: vryRest,
        vrz: vrzRest,
        vrxRest,
        vryRest,
        vrzRest,
        scale: 0.8 + Math.random() * 0.9,
        geometryIndex: Math.floor(Math.random() * 3),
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
    const scrollRatio = parseFloat(document.documentElement.style.getPropertyValue('--scroll-ratio') || '0');
    const isMouseDown = isMouseDownRef.current;

    // Expand shockwaves
    const activeWaves = shockwavesRef.current;
    for (let w = activeWaves.length - 1; w >= 0; w--) {
      const sw = activeWaves[w];
      sw.radius += 0.12;
      if (sw.radius > sw.maxRadius) {
        activeWaves.splice(w, 1);
      }
    }

    groupRef.current.children.forEach((mesh, index) => {
      const data = shardsData[index];

      // Sinusoidal space hover waves (Wobble)
      const hoverWobbleY = Math.sin(time * 0.45 + index) * 0.0035;
      const hoverWobbleX = Math.cos(time * 0.35 + index) * 0.0025;

      // Apply shockwave forces
      activeWaves.forEach((sw) => {
        const dx = data.x - sw.x;
        const dy = data.y - sw.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Shard gets hit by expanding shockwave ring
        const deltaDist = dist - sw.radius;
        if (Math.abs(deltaDist) < 0.4) {
          const pushForce = (1.5 / (dist || 0.6)) * sw.strength * 0.09;
          data.vx += (dx / (dist || 1)) * pushForce;
          data.vy += (dy / (dist || 1)) * pushForce;
          
          // Apply spin impulses
          data.vrx += (Math.random() - 0.5) * 0.15;
          data.vry += (Math.random() - 0.5) * 0.15;
          data.vrz += (Math.random() - 0.5) * 0.15;
        }
      });

      // Gravity black hole pull
      const dxMouse = data.x - mouseX;
      const dyMouse = data.y - mouseY;
      const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

      if (isMouseDown) {
        // Attract shards towards cursor
        const pullStrength = 0.006;
        data.vx -= (dxMouse / (distMouse || 1)) * pullStrength;
        data.vy -= (dyMouse / (distMouse || 1)) * pullStrength;
        
        // Swirl spin speedup
        data.vrx += 0.004;
        data.vry += 0.004;
      } else {
        // Standard repulsion when close
        if (distMouse < 2.2) {
          const force = (2.2 - distMouse) * 0.005;
          data.vx += (dxMouse / (distMouse || 1)) * force;
          data.vy += (dyMouse / (distMouse || 1)) * force;
        }
      }

      // Physics integration (damping friction)
      data.x += data.vx + hoverWobbleX;
      data.y += data.vy + hoverWobbleY;
      data.z += data.vz;

      data.vx *= 0.94;
      data.vy *= 0.94;

      // Decay spin velocity back to resting drift rate
      data.vrx = data.vrx * 0.95 + data.vrxRest * 0.05;
      data.vry = data.vry * 0.95 + data.vryRest * 0.05;
      data.vrz = data.vrz * 0.95 + data.vrzRest * 0.05;

      // Slow orbital rotation augmented by scroll speed
      data.rx += data.vrx + scrollRatio * 0.015;
      data.ry += data.vry + scrollRatio * 0.02;
      data.rz += data.vrz + scrollRatio * 0.015;

      // Bound containment (keep within scene boundaries)
      if (data.x > 6.2) data.x = -6.2;
      if (data.x < -6.2) data.x = 6.2;
      if (data.y > 4.6) data.y = -4.6;
      if (data.y < -4.6) data.y = 4.6;

      mesh.position.set(data.x, data.y, data.z);
      mesh.rotation.set(data.rx, data.ry, data.rz);
      mesh.scale.set(data.scale, data.scale, data.scale);
    });
  });

  return (
    <group ref={groupRef}>
      {shardsData.map((data, index) => (
        <mesh
          key={index}
          geometry={geometries[data.geometryIndex]}
          material={materials[data.materialIndex]}
          onClick={(e) => {
            e.stopPropagation();
            // Spin rapidly on click
            data.vrx = (Math.random() - 0.5) * 0.28;
            data.vry = (Math.random() - 0.5) * 0.28;
            data.vrz = (Math.random() - 0.5) * 0.28;
            // Cycle color/material on click
            data.materialIndex = (data.materialIndex + 1) % materials.length;
          }}
        />
      ))}
    </group>
  );
}

// Background Starfield points
function SpaceStarfield({ count = 220 }) {
  const pointsRef = useRef();

  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = -4.0 - Math.random() * 4.0; // Place deep in background
      spd[i] = 0.002 + Math.random() * 0.005;
    }
    return [pos, spd];
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const posArr = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      // Stars drift slowly to the left to show cosmic rotation
      posArr[i * 3] -= speeds[i];
      if (posArr[i * 3] < -6.5) {
        posArr[i * 3] = 6.5;
        posArr[i * 3 + 1] = (Math.random() - 0.5) * 8;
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
        color="#FFFFFF"
        size={0.025}
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}

function GlassRodCuboidal() {
  const rodRef = useRef();

  useFrame((state) => {
    const scrollRatio = parseFloat(document.documentElement.style.getPropertyValue('--scroll-ratio') || '0');
    if (rodRef.current) {
      // Rotates ONLY when scrolled
      rodRef.current.rotation.y = scrollRatio * Math.PI * 6;
    }
  });

  return (
    <group ref={rodRef} position={[0, 0.4, -1.0]}>
      {/* Outer Rectangular Glass Casing - Flat and wide */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.4, 10, 0.4]} />
        <meshPhysicalMaterial
          color="#FFFFFF"
          roughness={0.02}
          metalness={0.15}
          transparent
          transmission={0.96}
          ior={1.55}
          thickness={1.8}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner Glowing Neon Core Sheet */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.1, 9.8, 0.08]} />
        <meshBasicMaterial color="#FF75B5" />
      </mesh>

      {/* Chrome Top End Cap */}
      <mesh position={[0, 5.015, 0]}>
        <boxGeometry args={[1.48, 0.15, 0.48]} />
        <meshPhysicalMaterial 
          color="#E5E7EB" 
          metalness={0.98} 
          roughness={0.05} 
          clearcoat={1.0}
        />
      </mesh>

      {/* Chrome Bottom End Cap */}
      <mesh position={[0, -5.015, 0]}>
        <boxGeometry args={[1.48, 0.15, 0.48]} />
        <meshPhysicalMaterial 
          color="#E5E7EB" 
          metalness={0.98} 
          roughness={0.05} 
          clearcoat={1.0}
        />
      </mesh>
    </group>
  );
}

export default function Space3D() {
  const shockwaves = useRef([]);
  const isMouseDown = useRef(false);

  const handlePointerDown = (e) => {
    isMouseDown.current = true;
    // Map click coordinates to spawn a shockwave force
    shockwaves.current.push({
      x: e.point.x,
      y: e.point.y,
      radius: 0.05,
      maxRadius: 6.5,
      strength: 1.8
    });
  };

  const handlePointerUp = () => {
    isMouseDown.current = false;
  };

  return (
    <>
      {/* Dark space ambient light */}
      <ambientLight intensity={0.4} />

      {/* Serious White and Silver light beams */}
      <directionalLight position={[5, 5, 5]} intensity={2.0} color="#FFFFFF" />   {/* Pure White */}
      <directionalLight position={[-5, -5, 5]} intensity={1.6} color="#E5E7EB" /> {/* Silver Light */}
      <directionalLight position={[0, 8, -2]} intensity={1.2} color="#9CA3AF" />  {/* Muted Slate */}

      {/* Invisible Click-catching Plane at z = 0 */}
      <mesh
        position={[0, 0, 0]}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <planeGeometry args={[22, 16]} />
        <meshBasicMaterial transparent opacity={0.0} depthWrite={false} />
      </mesh>

      {/* Starfield */}
      <SpaceStarfield count={240} />

      {/* Central Glass Rod Cuboidal */}
      <GlassRodCuboidal />

      {/* Translucent Glass Shards */}
      <FloatingGlassCrystals 
        count={18} 
        shockwavesRef={shockwaves}
        isMouseDownRef={isMouseDown}
      />
    </>
  );
}
