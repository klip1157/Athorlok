// AETHERLOCK Steampunk Theme Constants

export const COLORS = {
  // Primary Steampunk Palette
  brass: '#B8860B',
  brassLight: '#D4A84B',
  brassDark: '#8B6914',
  copper: '#B87333',
  copperPatina: '#4A766E',
  bronze: '#CD7F32',
  
  // Accent Colors
  amber: '#FFBF00',
  amberGlow: '#FFD700',
  rust: '#8B4513',
  oxidized: '#3D3D3D',
  
  // Signal Colors
  signalGreen: '#39FF14',
  signalAmber: '#FFB347',
  signalRed: '#FF4444',
  signalBlue: '#00BFFF',
  
  // Background Colors
  backgroundDark: '#0D0A07',
  backgroundMedium: '#1A1510',
  backgroundLight: '#2A231A',
  
  // Text Colors
  textPrimary: '#E8DCC8',
  textSecondary: '#A89880',
  textGlow: '#FFE4B5',
  
  // Glass/Viewport
  glassGreen: '#1A3D2B',
  glassTint: 'rgba(26, 61, 43, 0.3)',
};

export const FONTS = {
  primary: 'System',
  display: 'System',
};

export const SHADOWS = {
  glow: {
    shadowColor: COLORS.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 10,
  },
  inset: {
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 5,
  },
};

export const SPIRIT_BOX_PHRASES = {
  // Tier I - Mundane (soft, static-infused)
  mundane: [
    'Still...', 'Wait...', 'Here...', 'Cold...', 'Dark...',
    'Listen...', 'Quiet...', 'Shadow...', 'Fading...', 'Near...',
    'Watch...', 'Alone...', 'Time...', 'Gone...', 'Stay...',
    'Empty...', 'Old...', 'Lost...', 'Searching...', 'Waiting...',
  ],
  
  // Tier II - Spooky (whispered, context-sensitive)
  spooky: [
    'Behind you...', "Don't turn...", 'Not alone...', 'They see...',
    'Closer now...', 'In the dark...', 'Watch the corner...', 'Something moved...',
    'Feel that?...', 'Getting cold...', 'Who are you?...', 'Why here?...',
    'Left behind...', 'Never left...', 'Still here...', 'Remember me...',
    'Can you hear?...', 'Through the veil...', 'The door opens...', 'Watching always...',
  ],
  
  // Tier III - Intensely Malevolent
  malevolent: [
    'Look at it...', 'You opened it...', "Don't stop now...",
    'We see everything...', 'Too late...', 'Coming through...',
    'Let us in...', 'You called us...', 'No escape...',
    'Getting closer...', 'Behind the mirror...', 'In your shadow...',
    'We were waiting...', 'Finally...', 'The door is open...',
  ],
};

export const COHERENCE_COLORS = {
  stable: COLORS.signalAmber,    // Amber = stable coherence
  partial: COLORS.signalGreen,  // Green = partial coherence  
  low: COLORS.signalRed,        // Red = low coherence
};
