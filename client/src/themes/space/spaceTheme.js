export const spaceTheme = {
  id: 'space',
  name: 'Cosmic Glass',
  videoLandscape: null,
  videoPortrait: null,
  videoFilter: 'none',
  logoImage: '/assets/space theme/space.svg',
  cssVariables: {
    '--color-primary': '#E5E7EB',       /* Slate Silver */
    '--color-secondary': '#9CA3AF',     /* Muted Silver Gray */
    '--color-accent': '#FFFFFF',        /* High-contrast Pure White */
    '--bg-color': '#06070B',            /* Absolute Obsidian Black */
    '--color-text': '#F3F4F6',          /* Light Gray text */
    '--color-text-muted': '#6B7280',    /* Muted Slate Charcoal text */
    '--glass-bg': 'rgba(6, 7, 12, 0.94)', /* Plane dark Solo Leveling HUD screen panel */
    '--glass-border': 'rgba(229, 231, 235, 0.18)',
    '--poster-bg': 'radial-gradient(circle at 50% 50%, #0a0a0f 0%, #06070B 100%)'
  },
  copy: {
    label: 'Theme 04 / Cosmic Glass',
    title: 'Cosmic Glass HUD',
    subtitle: 'Venture into a serious, high-end dark monochrome Jarvis interface constructed of rotating crystal glass shards, physical click shockwaves, and a tactical galaxy gravity well.',
    cards: [
      {
        icon: '💎',
        title: 'Tactical Shards',
        desc: 'Rotating 3D glass crystals drift in pitch-black space, refracting white light sources with crystal transparency.'
      },
      {
        icon: '🌌',
        title: 'Gravity Swirl',
        desc: 'Hold down the mouse button to activate a gravity well, swirling stardust and pulling shards towards your pointer.'
      },
      {
        icon: '🎛️',
        title: 'HUD Screen',
        desc: 'A plane dark dashboard styled with cybernetic corner brackets, a pixel grid backing, and technical specs.'
      }
    ]
  }
};
