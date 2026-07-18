import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Create a realistic 3D Extruded Golden Light Droplet
function createExtrudedDropGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.12);
  shape.bezierCurveTo(-0.08, 0.04, -0.08, -0.08, 0, -0.12);
  shape.bezierCurveTo(0.08, -0.08, 0.08, 0.04, 0, 0.12);

  const extrudeSettings = {
    depth: 0.015,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.004,
    bevelThickness: 0.004
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  return geometry;
}

// Falling Golden Droplets Reacting to Mouse Wind Eddies (Lower Frequency: 40 count)
function FallingGoldenDrops({ count = 45 }) {
  const groupRef = useRef();
  const dropGeometry = useMemo(() => createExtrudedDropGeometry(), []);

  const materials = useMemo(() => {
    return [
      new THREE.MeshStandardMaterial({
        color: '#FFE17B', // Bright golden yellow
        roughness: 0.2,
        metalness: 0.8,
        side: THREE.DoubleSide
      }),
      new THREE.MeshStandardMaterial({
        color: '#FFF8D6', // Creamy highlight gold
        roughness: 0.3,
        metalness: 0.7,
        side: THREE.DoubleSide
      }),
      new THREE.MeshStandardMaterial({
        color: '#F4D160', // Warm deep gold
        roughness: 0.25,
        metalness: 0.85,
        side: THREE.DoubleSide
      })
    ];
  }, []);

  const dropsData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: (Math.random() - 0.5) * 12,
        y: Math.random() * 12 - 6,
        z: (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.008,
        vy: 0.008 + Math.random() * 0.014, // Lower velocity than leaves/petals (slow falling)
        vz: (Math.random() - 0.5) * 0.008,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 0.015,
        vry: (Math.random() - 0.5) * 0.02,
        vrz: (Math.random() - 0.5) * 0.015,
        scale: 0.7 + Math.random() * 0.6,
        materialIndex: Math.floor(Math.random() * 3)
      });
    }
    return data;
  }, [count]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (!groupRef.current) return;

    const windX = Math.sin(time * 0.3) * 0.008;
    const windZ = Math.cos(time * 0.2) * 0.006;
    const mouseX = state.pointer.x * 5.5; 
    const mouseY = state.pointer.y * 3.8;

    groupRef.current.children.forEach((mesh, index) => {
      const data = dropsData[index];
      data.y -= data.vy;
      data.x += data.vx + windX + Math.sin(time * 1.5 + data.y) * 0.002;
      data.z += data.vz + windZ;
      data.rx += data.vrx;
      data.ry += data.vry;
      data.rz += data.vrz + windX * 0.05;

      const dx = data.x - mouseX;
      const dy = data.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 2.2) {
        const force = (2.2 - dist) * 0.01;
        data.x += (dx / (dist || 1)) * force;
        data.y += (dy / (dist || 1)) * force * 0.3;
      }

      if (data.y < -6.0) {
        data.y = 6.0;
        data.x = (Math.random() - 0.5) * 12;
        data.z = (Math.random() - 0.5) * 6;
      }

      mesh.position.set(data.x, data.y, data.z);
      mesh.rotation.set(data.rx, data.ry, data.rz);
      mesh.scale.set(data.scale, data.scale, data.scale);
    });
  });

  return (
    <group ref={groupRef}>
      {dropsData.map((data, index) => (
        <mesh 
          key={index} 
          geometry={dropGeometry} 
          material={materials[data.materialIndex]} 
        />
      ))}
    </group>
  );
}

// 3D Sun Dust Particles floating gently in light beams
function SunDust({ count = 120 }) {
  const pointsRef = useRef();

  const [positions, speeds, phases] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const phs = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
      spd[i] = 0.005 + Math.random() * 0.015;
      phs[i] = Math.random() * Math.PI * 2;
    }
    return [pos, spd, phs];
  }, [count]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();
    const posArr = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      posArr[i * 3 + 1] -= speeds[i] * 0.25;
      posArr[i * 3] += Math.sin(time * 0.4 + phases[i]) * 0.0015;
      posArr[i * 3 + 2] += Math.cos(time * 0.3 + phases[i]) * 0.0015;

      if (posArr[i * 3 + 1] < -5.0) {
        posArr[i * 3 + 1] = 5.0;
        posArr[i * 3] = (Math.random() - 0.5) * 12;
        posArr[i * 3 + 2] = (Math.random() - 0.5) * 6;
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
        color="#FFE17B"
        size={0.038}
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Warm Golden Light Ray Beams
function SunBeam({ yOffset, speed, frequency, amplitude, opacity }) {
  const geomRef = useRef();

  const initialPositions = useMemo(() => {
    const arr = new Float32Array(50 * 3);
    for (let i = 0; i < 50; i++) {
      arr[i * 3] = i * 0.3 - 7.5;
      arr[i * 3 + 1] = yOffset;
      arr[i * 3 + 2] = 0;
    }
    return arr;
  }, [yOffset]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (!geomRef.current) return;

    const positions = geomRef.current.attributes.position.array;
    for (let i = 0; i < 50; i++) {
      const x = i * 0.3 - 7.5;
      const y = yOffset + Math.sin(x * frequency + time * speed) * amplitude + Math.cos(x * 0.35 + time) * (amplitude * 0.08);
      const z = Math.cos(x * frequency * 0.5 + time * speed * 0.5) * amplitude;
      
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }
    geomRef.current.attributes.position.needsUpdate = true;
  });

  return (
    <line>
      <bufferGeometry ref={geomRef}>
        <bufferAttribute
          attach="attributes-position"
          args={[initialPositions, 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial
        color="#FFF5D0" // Soft golden crepuscular streak color
        transparent
        opacity={opacity}
        linewidth={1.2}
      />
    </line>
  );
}

// 3D Golden Celestial Sword etched behind the heaven frame
function CelestialSword3D() {
  const groupRef = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (!groupRef.current) return;
    
    // Slow celestial rotation and wobble float
    groupRef.current.rotation.y = time * 0.15;
    groupRef.current.rotation.z = Math.PI / 4 + Math.sin(time * 0.4) * 0.05;
    groupRef.current.position.y = 0.5 + Math.sin(time * 0.6) * 0.12;
  });

  return (
    <group ref={groupRef} position={[0, 0.5, -2.8]}>
      {/* Blade */}
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[0.1, 3.4, 0.02]} />
        <meshPhysicalMaterial 
          color="#FFE17B" 
          metalness={0.95} 
          roughness={0.1} 
          clearcoat={1.0}
          clearcoatRoughness={0.05}
        />
      </mesh>
      {/* Central Ridge Line of the blade */}
      <mesh position={[0, 0.8, 0.011]}>
        <boxGeometry args={[0.012, 3.4, 0.005]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      {/* Crossguard / Hilt */}
      <mesh position={[0, -1.0, 0]}>
        <boxGeometry args={[0.9, 0.08, 0.08]} />
        <meshPhysicalMaterial color="#D4AF37" metalness={1.0} roughness={0.15} />
      </mesh>
      {/* Hilt detailing wings */}
      <mesh position={[-0.38, -0.92, 0]} rotation={[0, 0, Math.PI / 6]}>
        <boxGeometry args={[0.2, 0.04, 0.04]} />
        <meshPhysicalMaterial color="#FFE17B" metalness={1.0} />
      </mesh>
      <mesh position={[0.38, -0.92, 0]} rotation={[0, 0, -Math.PI / 6]}>
        <boxGeometry args={[0.2, 0.04, 0.04]} />
        <meshPhysicalMaterial color="#FFE17B" metalness={1.0} />
      </mesh>
      {/* Grip/Handle */}
      <mesh position={[0, -1.4, 0]}>
        <cylinderGeometry args={[0.04, 0.045, 0.7, 12]} />
        <meshStandardMaterial color="#3E2723" roughness={0.7} />
      </mesh>
      {/* Pommel */}
      <mesh position={[0, -1.8, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshPhysicalMaterial color="#D4AF37" metalness={1.0} roughness={0.1} />
      </mesh>
    </group>
  );
}

function CloudPillarRod() {
  const rodRef = useRef();

  useFrame((state) => {
    const scrollRatio = parseFloat(document.documentElement.style.getPropertyValue('--scroll-ratio') || '0');
    if (rodRef.current) {
      // Rotates ONLY when scrolled. Multiplier of 6 gives ~3 full rotations over page length
      rodRef.current.rotation.y = scrollRatio * Math.PI * 6;
    }
  });

  const cloudPuffs = useMemo(() => {
    return [
      { y: -4.5, x: 0.3, z: 0.2, radius: 1.1 },
      { y: -3.8, x: -0.2, z: -0.3, radius: 1.3 },
      { y: -3.0, x: 0.4, z: 0.3, radius: 1.25 },
      { y: -2.2, x: -0.35, z: 0.4, radius: 1.45 },
      { y: -1.3, x: 0.3, z: -0.4, radius: 1.35 },
      { y: -0.5, x: -0.4, z: 0.35, radius: 1.55 },
      { y: 0.4, x: 0.45, z: -0.2, radius: 1.45 },
      { y: 1.3, x: -0.4, z: 0.4, radius: 1.55 },
      { y: 2.2, x: 0.3, z: -0.35, radius: 1.35 },
      { y: 3.0, x: -0.35, z: -0.2, radius: 1.25 },
      { y: 3.8, x: 0.2, z: 0.3, radius: 1.15 },
      { y: 4.5, x: -0.2, z: -0.2, radius: 0.95 }
    ];
  }, []);

  return (
    <group ref={rodRef} position={[0, 0.4, -1.1]}>
      {/* Central Translucent Pillar Core - Thicker and taller */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 10, 16]} />
        <meshPhysicalMaterial 
          color="#FFFDF6" 
          roughness={0.9} 
          transmission={0.8} 
          thickness={0.5} 
          transparent 
          opacity={0.3} 
        />
      </mesh>

      {/* Fluffy Cloud Puffs - Significantly scaled up */}
      {cloudPuffs.map((puff, i) => (
        <mesh key={i} position={[puff.x, puff.y, puff.z]}>
          <sphereGeometry args={[puff.radius, 12, 12]} />
          <meshPhysicalMaterial 
            color="#FFFFFF"
            roughness={0.85}
            transmission={0.4}
            thickness={0.3}
            transparent
            opacity={0.82}
            emissive="#FFEFC2"
            emissiveIntensity={0.12}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function Heaven3D() {
  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[6, 12, 6]} intensity={2.0} color="#FFFAED" />
      <directionalLight position={[-6, -12, -6]} intensity={0.4} color="#D4ADFC" />

      {/* Sun Dust Particles */}
      <SunDust count={130} />

      {/* Slow Dropping Golden Celestial Spheres */}
      <FallingGoldenDrops count={40} />

      {/* Central Cloud Pillar */}
      <CloudPillarRod />

      {/* Floating Celestial Golden Sword */}
      <CelestialSword3D />

      {/* 5 soft shimmering golden rays */}
      <SunBeam yOffset={2.5} speed={1.3} frequency={0.45} amplitude={0.3} opacity={0.35} />
      <SunBeam yOffset={1.2} speed={1.7} frequency={0.4} amplitude={0.4} opacity={0.45} />
      <SunBeam yOffset={0.0} speed={1.5} frequency={0.45} amplitude={0.35} opacity={0.5} />
      <SunBeam yOffset={-1.2} speed={1.9} frequency={0.5} amplitude={0.25} opacity={0.4} />
      <SunBeam yOffset={-2.5} speed={1.1} frequency={0.55} amplitude={0.2} opacity={0.3} />
    </>
  );
}
