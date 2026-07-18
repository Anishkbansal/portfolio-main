export const lightTheme = {
  id: 'pearl',
  name: 'Pearl Oasis',
  videoLandscape: null,
  videoPortrait: null,
  videoFilter: 'none',
  logoImage: '/assets/light theme/light.svg',
  cssVariables: {
    '--color-primary': '#1D4ED8',       /* Deeper blue for contrast */
    '--color-secondary': '#C2410C',     /* Deeper orange for contrast */
    '--color-accent': '#B45309',
    '--bg-color': '#DDE2EB',            /* Softer ambient gray-blue */
    '--color-text': '#0F172A',          /* Ultra-dark slate for perfect contrast */
    '--color-text-muted': '#334155',    /* Dark slate for readable descriptions */
    '--glass-bg': 'rgba(255, 255, 255, 0.38)', /* Spatial glassmorphism base */
    '--glass-border': 'rgba(255, 255, 255, 0.45)',
    '--poster-bg': 'linear-gradient(135deg, #EBEFF5 0%, #DDE2EB 100%)'
  },
  copy: {
    label: 'Theme 05 / Pearl Oasis',
    title: 'Pearl Oasis Light',
    subtitle: 'Step into a bright, clean alabaster sanctuary. Experience floating 3D pearlescent bubbles, amber sun flares drifting upward, and a premium frosted glass interface.',
    cards: [
      {
        icon: '🫧',
        title: 'Pearlescent Orbs',
        desc: 'Delicate 3D glass bubbles drift, rotate, and refract warm sunbeams in the light background.'
      },
      {
        icon: '☀️',
        title: 'Solar Drift',
        desc: 'Glowing amber solar dust particles float upward across the clean white viewport.'
      },
      {
        icon: '❄️',
        title: 'Frosted Glass',
        desc: 'A premium, highly readable frosted glass card frame displaying contents with a soft blue tint.'
      }
    ]
  }
};
