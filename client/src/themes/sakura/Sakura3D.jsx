import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Create a realistic 3D Extruded Sakura Petal Geometry
function createExtrudedPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.12);
  shape.bezierCurveTo(-0.09, 0.08, -0.11, -0.04, -0.03, -0.12);
  shape.lineTo(0, -0.07);
  shape.lineTo(0.03, -0.12);
  shape.bezierCurveTo(0.11, -0.04, 0.09, 0.08, 0, 0.12);

  const extrudeSettings = {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.004,
    bevelThickness: 0.004
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();

  // Cup bending
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bentZ = z - 0.28 * (x * x) - 0.18 * (y * y);
    pos.setZ(i, bentZ);
  }
  
  geometry.computeVertexNormals();
  return geometry;
}

function FallingPetals({ count = 80 }) {
  const groupRef = useRef();
  const petalGeometry = useMemo(() => createExtrudedPetalGeometry(), []);
  
  const materials = useMemo(() => {
    return [
      new THREE.MeshStandardMaterial({
        color: '#FFB7C5',
        roughness: 0.55,
        metalness: 0.15,
        side: THREE.DoubleSide
      }),
      new THREE.MeshStandardMaterial({
        color: '#FF9CB6',
        roughness: 0.5,
        metalness: 0.1,
        side: THREE.DoubleSide
      }),
      new THREE.MeshStandardMaterial({
        color: '#FFA8C2',
        roughness: 0.6,
        metalness: 0.2,
        side: THREE.DoubleSide
      })
    ];
  }, []);

  const petalsData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: (Math.random() - 0.5) * 12,
        y: Math.random() * 12 - 6,
        z: (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.01,
        vy: 0.015 + Math.random() * 0.02,
        vz: (Math.random() - 0.5) * 0.01,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 0.02,
        vry: (Math.random() - 0.5) * 0.03,
        vrz: (Math.random() - 0.5) * 0.02,
        scale: 0.9 + Math.random() * 0.7,
        materialIndex: Math.floor(Math.random() * 3)
      });
    }
    return data;
  }, [count]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (!groupRef.current) return;

    const windX = Math.sin(time * 0.45) * 0.015;
    const windZ = Math.cos(time * 0.35) * 0.01;
    const mouseX = state.pointer.x * 5.5; 
    const mouseY = state.pointer.y * 3.8;

    groupRef.current.children.forEach((mesh, index) => {
      const data = petalsData[index];
      data.y -= data.vy;
      data.x += data.vx + windX + Math.sin(time * 2 + data.y) * 0.003;
      data.z += data.vz + windZ;
      data.rx += data.vrx;
      data.ry += data.vry;
      data.rz += data.vrz + windX * 0.08;

      const dx = data.x - mouseX;
      const dy = data.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 1.8) {
        const force = (1.8 - dist) * 0.015;
        data.x += (dx / (dist || 1)) * force;
        data.y += (dy / (dist || 1)) * force * 0.4;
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
      {petalsData.map((data, index) => (
        <mesh 
          key={index} 
          geometry={petalGeometry} 
          material={materials[data.materialIndex]} 
        />
      ))}
    </group>
  );
}

function WindStreak({ yOffset, speed, frequency, amplitude, opacity }) {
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
      const y = yOffset + Math.sin(x * frequency + time * speed) * amplitude + Math.cos(x * 0.4 + time) * (amplitude * 0.15);
      const z = Math.cos(x * frequency * 0.6 + time * speed * 0.7) * amplitude;
      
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
        color="#FFA8C2"
        transparent
        opacity={opacity}
        linewidth={2.0}
      />
    </line>
  );
}

function SakuraTreeRod() {
  const rodRef = useRef();

  useFrame((state) => {
    const scrollRatio = parseFloat(document.documentElement.style.getPropertyValue('--scroll-ratio') || '0');
    if (rodRef.current) {
      // Rotates ONLY when scrolled
      rodRef.current.rotation.y = scrollRatio * Math.PI * 6;
    }
  });

  const trunkGeometry = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.38, 0.52, 10, 18, 40);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i); // ranges from -5 to 5
      const z = pos.getZ(i);
      const angle = Math.atan2(z, x);
      const r = Math.sqrt(x*x + z*z);
      
      // Bends and curves along the height for organic look
      const curveX = Math.sin(y * 0.6) * 0.32 + Math.cos(y * 0.3) * 0.15;
      const curveZ = Math.cos(y * 0.5) * 0.28 + Math.sin(y * 0.4) * 0.18;
      
      // Horizontal sakura bark ridges and rings
      const rings = Math.sin(y * 9.0) * 0.04 + Math.cos(angle * 3) * 0.02;
      
      // Flare at root base (y close to -5)
      const flare = Math.max(0, -y - 2) * 0.12;
      
      const finalR = r + rings + flare;
      pos.setX(i, Math.cos(angle) * finalR + curveX);
      pos.setY(i, y);
      pos.setZ(i, Math.sin(angle) * finalR + curveZ);
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  const barkMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: '#3C302E', // Charcoal cherry bark tone
      roughness: 0.98,
      metalness: 0.02,
      clearcoat: 0.0,
      flatShading: true // Flat shading emphasizes the rough bark ridges
    });
  }, []);

  return (
    <mesh ref={rodRef} position={[0, 0.4, -1.1]} geometry={trunkGeometry} material={barkMaterial} />
  );
}

export default function Sakura3D() {
  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[5, 10, 5]} intensity={1.8} color="#ffffff" />
      <directionalLight position={[-5, -10, -5]} intensity={0.5} color="#B983FF" />

      {/* Falling beveled 3D Petals */}
      <FallingPetals count={80} />

      {/* Central Rotating Sakura Tree Rod */}
      <SakuraTreeRod />

      {/* 5 Bold wavy wind streaks */}
      <WindStreak yOffset={2.5} speed={1.8} frequency={0.6} amplitude={0.4} opacity={0.45} />
      <WindStreak yOffset={1.2} speed={2.3} frequency={0.5} amplitude={0.5} opacity={0.55} />
      <WindStreak yOffset={0.0} speed={2.0} frequency={0.55} amplitude={0.45} opacity={0.6} />
      <WindStreak yOffset={-1.2} speed={2.5} frequency={0.65} amplitude={0.35} opacity={0.5} />
      <WindStreak yOffset={-2.5} speed={1.6} frequency={0.7} amplitude={0.3} opacity={0.4} />
    </>
  );
}
