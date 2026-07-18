export const jungleTheme = {
  id: 'jungle',
  name: 'Earthy Path',
  videoLandscape: '/assets/jungle theme/looped bg.mp4',
  videoPortrait: '/assets/jungle theme/looped bg Potrait.mp4',
  videoFilter: 'none',
  logoImage: '/assets/jungle theme/leaf.svg',
  cssVariables: {
    '--color-primary': '#9BCF53', // Bright vibrant leaf green
    '--color-secondary': '#4F6F52', // Deep jungle canopy forest green
    '--color-accent': '#C3AC7E', // Earthy moss warm sand
    '--bg-color': '#08130B', // Deep forest black/dark green shadow
    '--color-text': '#F3F8F2', // Clean off-white-green text
    '--color-text-muted': '#8E9F8D', // Soft sage green muted text
    '--glass-bg': 'rgba(8, 19, 11, 0.45)', // Dark forest translucent glass
    '--glass-border': 'rgba(255, 255, 255, 0.06)',
    '--poster-bg': 'radial-gradient(circle at 50% 50%, #152718 0%, #08130B 100%)'
  },
  copy: {
    label: 'Theme 02 / Earthy Path',
    title: 'Earthy Sanctuary',
    subtitle: 'Explore the depths of a misty, sun-drenched jungle canopy with floating green leaves, falling forest particles, and natural light streams.',
    cards: [
      {
        icon: '🌿',
        title: '3D Leaf Canopy',
        desc: 'Realistic 3D leaves are rendered as high-fidelity extruded geometries that rotate and float gently across the screen.'
      },
      {
        icon: '💧',
        title: 'Dewdrop Condensation',
        desc: 'Falling leaves adhere temporarily to the glass window pane, sliding with realistic gravity-induced friction before detaching.'
      },
      {
        icon: '☀️',
        title: 'Volumetric Crepuscular Rays',
        desc: 'Warm sunbeams flow diagonally down the viewport. Interactive mouse movements create wind eddies that bend leaf trajectories.'
      }
    ]
  }
};
