/**
 * StreamFlix - Subscription Plans Dataset (plans.js)
 * Defines the three membership tiers and helper lookup utilities.
 */

const PLANS_DATA = [
  {
    id: 'basic',
    name: 'Basic Plan',
    shortName: 'Basic',
    price: 99,
    currency: 'INR',
    symbol: '₹',
    interval: 'month',
    durationDays: 30,
    tierLevel: 1,
    quality: 'Standard (480p)',
    qualityShort: 'SD 480p',
    accessLabel: 'Basic content access',
    maxDevices: 1,
    devicesLabel: '1 Device',
    highlighted: false,
    badge: null,
    description: 'Essential streaming for solo viewers on any single screen.',
    features: [
      'Standard video quality (480p SD)',
      'Basic content access (Free + Basic catalog)',
      'Stream on 1 device at a time',
      'Personal watchlist & multi-facet search',
      'Cancel or upgrade anytime'
    ]
  },
  {
    id: 'standard',
    name: 'Standard Plan',
    shortName: 'Standard',
    price: 199,
    currency: 'INR',
    symbol: '₹',
    interval: 'month',
    durationDays: 30,
    tierLevel: 2,
    quality: 'Full HD (1080p)',
    qualityShort: 'Full HD',
    accessLabel: 'More content access',
    maxDevices: 2,
    devicesLabel: '2 Devices',
    highlighted: false,
    badge: 'Great Value',
    description: 'Crisp Full HD entertainment with expanded access across two devices.',
    features: [
      'Full HD video quality (1080p)',
      'More content access (Free + Basic + Standard)',
      'Stream on 2 devices simultaneously',
      'Priority playback & full series library',
      'Cancel or upgrade anytime'
    ]
  },
  {
    id: 'premium',
    name: 'Premium Plan',
    shortName: 'Premium',
    price: 299,
    currency: 'INR',
    symbol: '₹',
    interval: 'month',
    durationDays: 30,
    tierLevel: 3,
    quality: '4K Ultra HD + HDR',
    qualityShort: '4K UHD',
    accessLabel: 'Premium content access',
    maxDevices: 4,
    devicesLabel: '4 Devices',
    highlighted: true,
    badge: 'Most Popular',
    description: 'Ultimate cinema-grade 4K streaming with unrestricted access to all originals.',
    features: [
      '4K Ultra HD + HDR video quality',
      'Full Premium content access (All Exclusives)',
      'Stream on 4 devices simultaneously',
      'Early access to flagship movies & series',
      'Cancel anytime with instant status update'
    ]
  }
];

if (typeof window !== 'undefined') {
  window.StreamFlixData = window.StreamFlixData || {};
  window.StreamFlixData.plans = PLANS_DATA;
}
