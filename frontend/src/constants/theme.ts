// AETHERLOCK Steampunk Theme Constants - Realistic Equipment Design

export const COLORS = {
  // Metal & Material Colors
  brass: '#C9A227',
  brassHighlight: '#E8D48A',
  brassShadow: '#6B5A1E',
  brassEdge: '#A38520',
  copper: '#B87333',
  copperDark: '#8B4513',
  copperPatina: '#2F6B5E',
  bronze: '#8B7355',
  bronzeDark: '#5C4A3A',
  iron: '#4A4A4A',
  ironDark: '#2A2A2A',
  steel: '#71797E',
  
  // Glass & Lens
  glassGreen: '#0A2818',
  glassGreenLight: '#1A4A30',
  glassTint: 'rgba(10, 40, 24, 0.7)',
  glassReflection: 'rgba(255, 255, 255, 0.08)',
  
  // Leather & Wood
  leather: '#5C4033',
  leatherDark: '#3D2B24',
  leatherHighlight: '#7A5C4D',
  wood: '#4A3728',
  woodGrain: '#3D2E23',
  
  // Indicator Colors (Vintage Bulbs)
  bulbGreen: '#39FF14',
  bulbGreenGlow: 'rgba(57, 255, 20, 0.6)',
  bulbAmber: '#FFAA00',
  bulbAmberGlow: 'rgba(255, 170, 0, 0.6)',
  bulbRed: '#FF3333',
  bulbRedGlow: 'rgba(255, 51, 51, 0.6)',
  nixieOrange: '#FF6D00',
  
  // Engravings & Text
  engraving: '#8B7355',
  engravingLight: '#A89070',
  engravingShadow: '#4A3A2A',
  labelText: '#C4B59B',
  labelTextDim: '#7A6F5F',
  
  // Background & Shadow
  backgroundDeep: '#0A0806',
  backgroundDark: '#12100C',
  backgroundMedium: '#1E1A14',
  shadowDeep: 'rgba(0, 0, 0, 0.8)',
  shadowMedium: 'rgba(0, 0, 0, 0.5)',
  
  // Aged Effects
  rust: '#8B4513',
  oxidation: '#4A766E',
  grime: 'rgba(30, 20, 10, 0.3)',
  dust: 'rgba(180, 160, 140, 0.1)',
  
  // Signal Colors (for stick figures)
  signalStable: '#FFAA00',
  signalPartial: '#39FF14',
  signalLow: '#FF3333',

  // Aliases used by screens and overlays
  amber: '#FFAA00',
  signalAmber: '#FFAA00',
  signalGreen: '#39FF14',
  signalRed: '#FF3333',
  textPrimary: '#C4B59B',
  textSecondary: '#7A6F5F',
  oxidized: '#4A766E',
};

export const GRADIENTS = {
  brassVertical: ['#E8D48A', '#C9A227', '#8B7020', '#6B5A1E'],
  brassHorizontal: ['#6B5A1E', '#C9A227', '#E8D48A', '#C9A227', '#6B5A1E'],
  copperVertical: ['#CD8B62', '#B87333', '#8B4513'],
  leatherVertical: ['#7A5C4D', '#5C4033', '#3D2B24'],
  glassDepth: ['rgba(10, 40, 24, 0.9)', 'rgba(26, 74, 48, 0.7)', 'rgba(10, 40, 24, 0.9)'],
};

export const SHADOWS = {
  // Deep inset for dials
  dialInset: {
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 8,
  },
  // Raised metal effect
  metalRaised: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.6,
    shadowRadius: 4,
    elevation: 6,
  },
  // Glow for active elements
  activeGlow: {
    shadowColor: COLORS.bulbAmber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 10,
  },
  // Inner shadow effect (simulated)
  innerShadow: {
    borderTopColor: 'rgba(0, 0, 0, 0.4)',
    borderLeftColor: 'rgba(0, 0, 0, 0.3)',
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    borderRightColor: 'rgba(255, 255, 255, 0.05)',
  },
};

export const SPIRIT_BOX_PHRASES = {
  mundane: [
    'Still...', 'Wait...', 'Here...', 'Cold...', 'Dark...',
    'Listen...', 'Quiet...', 'Shadow...', 'Fading...', 'Near...',
    'Watch...', 'Alone...', 'Time...', 'Gone...', 'Stay...',
    'Empty...', 'Old...', 'Lost...', 'Searching...', 'Waiting...',
  ],
  spooky: [
    'Behind you...', "Don't turn...", 'Not alone...', 'They see...',
    'Closer now...', 'In the dark...', 'Watch the corner...', 'Something moved...',
    'Feel that?...', 'Getting cold...', 'Who are you?...', 'Why here?...',
    'Left behind...', 'Never left...', 'Still here...', 'Remember me...',
    'Can you hear?...', 'Through the veil...', 'The door opens...', 'Watching always...',
  ],
  malevolent: [
    'Look at it...', 'You opened it...', "Don't stop now...",
    'We see everything...', 'Too late...', 'Coming through...',
    'Let us in...', 'You called us...', 'No escape...',
    'Getting closer...', 'Behind the mirror...', 'In your shadow...',
    'We were waiting...', 'Finally...', 'The door is open...',
  ],
};

export const COHERENCE_COLORS = {
  stable: COLORS.signalStable,
  partial: COLORS.signalPartial,
  low: COLORS.signalLow,
};

// Typography for engraved text
export const TYPOGRAPHY = {
  engraved: {
    textShadowColor: COLORS.engravingShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  raised: {
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: -1, height: -1 },
    textShadowRadius: 1,
  },
};
