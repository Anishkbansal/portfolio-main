exports.getElements = (req, res) => {
  res.json([
    { id: 1, name: 'Torus Knot', type: 'geometry', description: 'A complex 3D shape representing system dynamics' },
    { id: 2, name: 'Sphere Sparkles', type: 'particles', description: 'Ambient particles reacting to user interaction' },
    { id: 3, name: 'Spotlight', type: 'lighting', description: 'Direct mouse tracking lighting setup' }
  ]);
};
