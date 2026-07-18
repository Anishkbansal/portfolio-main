import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Create a realistic 3D Extruded Leaf Geometry
function createExtrudedLeafGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.15);
  shape.bezierCurveTo(-0.1, 0.08, -0.09, -0.06, 0, -0.15);
  shape.lineTo(0, -0.15);
  shape.bezierCurveTo(0.09, -0.06, 0.1, 0.08, 0, 0.15);

  const extrudeSettings = {
    depth: 0.01,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.003,
    bevelThickness: 0.003
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();

  // Cup bending for realistic leaf curls
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bentZ = z - 0.22 * (x * x) + 0.15 * (y * y);
    pos.setZ(i, bentZ);
  }
  
  geometry.computeVertexNormals();
  return geometry;
}

function FallingLeaves({ count = 80 }) {
  const groupRef = useRef();
  const leafGeometry = useMemo(() => createExtrudedLeafGeometry(), []);
  
  const materials = useMemo(() => {
    return [
      new THREE.MeshStandardMaterial({
        color: '#9BCF53', // vibrant spring green
        roughness: 0.6,
        metalness: 0.1,
        side: THREE.DoubleSide
      }),
      new THREE.MeshStandardMaterial({
        color: '#A9B388', // warm olive green
        roughness: 0.65,
        metalness: 0.05,
        side: THREE.DoubleSide
      }),
      new THREE.MeshStandardMaterial({
        color: '#5F8D4E', // deep leaf green
        roughness: 0.7,
        metalness: 0.1,
        side: THREE.DoubleSide
      })
    ];
  }, []);

  const leavesData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: (Math.random() - 0.5) * 12,
        y: Math.random() * 12 - 6,
        z: (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 0.012,
        vy: 0.012 + Math.random() * 0.018,
        vz: (Math.random() - 0.5) * 0.01,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 0.02,
        vry: (Math.random() - 0.5) * 0.025,
        vrz: (Math.random() - 0.5) * 0.02,
        scale: 0.8 + Math.random() * 0.8,
        materialIndex: Math.floor(Math.random() * 3)
      });
    }
    return data;
  }, [count]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (!groupRef.current) return;

    const windX = Math.sin(time * 0.4) * 0.012;
    const windZ = Math.cos(time * 0.3) * 0.008;
    const mouseX = state.pointer.x * 5.5; 
    const mouseY = state.pointer.y * 3.8;

    groupRef.current.children.forEach((mesh, index) => {
      const data = leavesData[index];
      data.y -= data.vy;
      data.x += data.vx + windX + Math.sin(time * 1.8 + data.y) * 0.003;
      data.z += data.vz + windZ;
      data.rx += data.vrx;
      data.ry += data.vry;
      data.rz += data.vrz + windX * 0.06;

      const dx = data.x - mouseX;
      const dy = data.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 2.0) {
        const force = (2.0 - dist) * 0.012;
        data.x += (dx / (dist || 1)) * force;
        data.y += (dy / (dist || 1)) * force * 0.35;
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
      {leavesData.map((data, index) => (
        <mesh 
          key={index} 
          geometry={leafGeometry} 
          material={materials[data.materialIndex]} 
        />
      ))}
    </group>
  );
}

function SunStreak({ yOffset, speed, frequency, amplitude, opacity }) {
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
      const y = yOffset + Math.sin(x * frequency + time * speed) * amplitude + Math.cos(x * 0.3 + time) * (amplitude * 0.1);
      const z = Math.cos(x * frequency * 0.5 + time * speed * 0.6) * amplitude;
      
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
        color="#FFF5C2" // Golden warm sunbeam color
        transparent
        opacity={opacity}
        linewidth={1.5}
      />
    </line>
  );
}

function OakTreeRod() {
  const rodRef = useRef();

  useFrame((state) => {
    const scrollRatio = parseFloat(document.documentElement.style.getPropertyValue('--scroll-ratio') || '0');
    if (rodRef.current) {
      // Rotates ONLY when scrolled
      rodRef.current.rotation.y = scrollRatio * Math.PI * 6;
    }
  });

  const trunkGeometry = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.4, 0.58, 10, 18, 45);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const angle = Math.atan2(z, x);
      const r = Math.sqrt(x*x + z*z);
      
      // Oak organic trunk wobble
      const curveX = Math.sin(y * 0.5) * 0.25 + Math.cos(y * 0.22) * 0.1;
      const curveZ = Math.cos(y * 0.45) * 0.22 + Math.sin(y * 0.3) * 0.12;
      
      // Oak bark texture: deep vertical grooves/fissures
      const oakGrooves = Math.sin(angle * 8) * 0.055 + Math.cos(angle * 4 + y) * 0.02;
      
      // Knots
      let knotBump = 0;
      if (y > 0.6 && y < 2.2) {
        const dist = Math.abs(y - 1.4);
        knotBump = Math.max(0, 1 - dist * 1.3) * Math.sin(angle * 2.5) * 0.12;
      }
      if (y > -2.6 && y < -1.0) {
        const dist = Math.abs(y + 1.8);
        knotBump += Math.max(0, 1 - dist * 1.3) * Math.cos(angle * 2.5) * 0.1;
      }

      // Base flare
      const flare = Math.max(0, -y - 1.8) * 0.15;
      
      const finalR = r + oakGrooves + knotBump + flare;
      pos.setX(i, Math.cos(angle) * finalR + curveX);
      pos.setY(i, y);
      pos.setZ(i, Math.sin(angle) * finalR + curveZ);
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  const barkMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: '#3A2518', // Deep brown oak timber bark
      roughness: 0.98,
      metalness: 0.02,
      clearcoat: 0.0,
      flatShading: true // Flat shading renders realistic facets for vertical bark grooves
    });
  }, []);

  return (
    <mesh ref={rodRef} position={[0, 0.4, -1.1]} geometry={trunkGeometry} material={barkMaterial} />
  );
}

export default function Jungle3D() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} color="#F5F5E9" />
      <directionalLight position={[-5, -10, -5]} intensity={0.4} color="#4F6F52" />

      {/* Falling beveled 3D Jungle Leaves */}
      <FallingLeaves count={70} />

      {/* Central Rotating Oak Tree Rod */}
      <OakTreeRod />

      {/* 5 wavy crepuscular sunshine streaks */}
      <SunStreak yOffset={2.5} speed={1.5} frequency={0.5} amplitude={0.35} opacity={0.4} />
      <SunStreak yOffset={1.2} speed={2.0} frequency={0.45} amplitude={0.45} opacity={0.5} />
      <SunStreak yOffset={0.0} speed={1.7} frequency={0.5} amplitude={0.4} opacity={0.55} />
      <SunStreak yOffset={-1.2} speed={2.2} frequency={0.55} amplitude={0.3} opacity={0.45} />
      <SunStreak yOffset={-2.5} speed={1.3} frequency={0.6} amplitude={0.25} opacity={0.35} />
    </>
  );
}
