export const sakuraTheme = {
  id: 'sakura',
  name: 'Sakura Garden',
  videoLandscape: '/assets/sakura theme/looped bg.mp4',
  videoPortrait: '/assets/sakura theme/looped bg Potrait.mp4',
  videoFilter: 'none',
  logoImage: '/assets/sakura theme/sakura.svg',
  cssVariables: {
    '--color-primary': '#FF75B5', // Cherry blossom pink
    '--color-secondary': '#B983FF', // Sakura lavender
    '--color-accent': '#6E85B7', // Slate blue
    '--bg-color': '#06050a', // Deep violet-black
    '--color-text': '#F7F5FA',
    '--color-text-muted': '#A39EAE',
    '--glass-bg': 'rgba(14, 12, 22, 0.4)',
    '--glass-border': 'rgba(255, 255, 255, 0.08)',
    '--poster-bg': 'radial-gradient(circle at 50% 50%, #25162a 0%, #06050a 100%)'
  },
  copy: {
    label: 'Theme 01 / Sakura Garden',
    title: 'Sakura Interactive',
    subtitle: 'A quiet, glowing garden space overlayed with glass window panes, falling petals, and smooth scroll video scrubbing.',
    cards: [
      {
        icon: '🌸',
        title: '3D Petal Extrusion',
        desc: 'Sakura petals are rendered as physical extruded beveled meshes that curl organically and drift through space.'
      },
      {
        icon: '🍃',
        title: 'Glass Adhesion',
        desc: 'Petals fall and stick to the glass window pane, slide briefly, then detach to flutter and float down in the wind.'
      },
      {
        icon: '🌊',
        title: 'Fluid Wind Currents',
        desc: '5 bold glowing line streams flow across the screen. Hovering your mouse pushes nearby falling petals.'
      }
    ]
  }
};
