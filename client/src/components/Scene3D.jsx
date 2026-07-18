import React from 'react';
import { Canvas } from '@react-three/fiber';

export default function Scene3D({ theme }) {
  const SceneComponent = theme.Scene3DComponent;
  
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 60 }}
      gl={{ antialias: true, alpha: true }}
    >
      {/* Dynamically render active theme's R3F component layer */}
      {SceneComponent && <SceneComponent />}
    </Canvas>
  );
}
