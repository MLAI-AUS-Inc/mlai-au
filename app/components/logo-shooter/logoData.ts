/**
 * Sponsor Logo Data
 * Extracted from the existing logo cloud section
 */

import type { SponsorLogoData } from './types';

export const SPONSOR_LOGOS: SponsorLogoData[] = [
  // Government & Public Sector
  { name: 'eSafety Commissioner', imagePath: '/sponsor-logos/esafety-commissioner.png', size: 'large', category: 'Government & Public Sector' },
  { name: 'City of Melbourne', imagePath: '/sponsor-logos/city-of-melbourne.png', size: 'medium', category: 'Government & Public Sector' },
  { name: 'CSIRO', imagePath: '/sponsor-logos/csiro.png', size: 'medium', category: 'Government & Public Sector' },

  // Universities
  { name: 'University of Melbourne', imagePath: '/sponsor-logos/university-of-melbourne.png', size: 'large', category: 'Universities' },
  { name: 'Monash (MIME)', imagePath: '/sponsor-logos/monash-mime.png', size: 'large', category: 'Universities' },
  { name: 'Swinburne University', imagePath: '/sponsor-logos/swinburne-university.png', size: 'medium', category: 'Universities' },
  { name: 'RMIT University', imagePath: '/sponsor-logos/rmit-university.png', size: 'medium', category: 'Universities' },

  // Major Tech & Cloud
  { name: 'AWS', imagePath: '/sponsor-logos/aws.png', size: 'large', category: 'Major Tech & Cloud' },
  { name: 'Google Cloud', imagePath: '/sponsor-logos/google-cloud.png', size: 'large', category: 'Major Tech & Cloud' },
  { name: 'Alibaba Cloud', imagePath: '/sponsor-logos/alibaba-cloud.png', size: 'medium', category: 'Major Tech & Cloud' },
  { name: 'ByteDance', imagePath: '/sponsor-logos/bytedance.png', size: 'medium', category: 'Major Tech & Cloud' },
  { name: 'OpenAI', imagePath: '/sponsor-logos/openai.png', size: 'large', category: 'Major Tech & Cloud' },
  { name: 'Google', imagePath: '/sponsor-logos/google.png', size: 'large', category: 'Major Tech & Cloud' },
  { name: 'Anthropic', imagePath: '/sponsor-logos/anthropic.png', size: 'large', category: 'Major Tech & Cloud' },

  // Financial & Banking
  { name: 'NAB', imagePath: '/sponsor-logos/nab.png', size: 'large', category: 'Financial & Banking' },
  { name: 'Telstra', imagePath: '/sponsor-logos/telstra.png', size: 'large', category: 'Financial & Banking' },
  { name: 'PwC', imagePath: '/sponsor-logos/pwc.png', size: 'large', category: 'Financial & Banking' },

  // VCs & Accelerators
  { name: 'AirTree', imagePath: '/sponsor-logos/airtree.png', size: 'large', category: 'VCs & Accelerators' },
  { name: 'Squarepeg', imagePath: '/sponsor-logos/squarepeg.png', size: 'medium', category: 'VCs & Accelerators' },
  { name: 'Blackbird', imagePath: '/sponsor-logos/blackbird.png', size: 'medium', category: 'VCs & Accelerators' },
  { name: 'Antler', imagePath: '/sponsor-logos/antler.png', size: 'medium', category: 'VCs & Accelerators' },
  { name: 'Stone & Chalk', imagePath: '/sponsor-logos/stone-chalk.png', size: 'medium', category: 'VCs & Accelerators' },
  { name: 'MedTech Actuator', imagePath: '/sponsor-logos/medtech-actuator.png', size: 'small', category: 'VCs & Accelerators' },
  { name: 'Luna Startup Studio', imagePath: '/sponsor-logos/luna-startup-studio.png', size: 'small', category: 'VCs & Accelerators' },
  { name: 'StartSpace', imagePath: '/sponsor-logos/startspace.png', size: 'small', category: 'VCs & Accelerators' },

  // AI & Tech Startups
  { name: 'Eucalyptus', imagePath: '/sponsor-logos/eucalyptus.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'Helfie.ai', imagePath: '/sponsor-logos/helfie-ai.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'V2 Digital', imagePath: '/sponsor-logos/v2-digital.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'MIGA', imagePath: '/sponsor-logos/miga.png', size: 'small', category: 'AI & Tech Startups' },
  { name: 'Heidi Health', imagePath: '/sponsor-logos/heidi-health.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'Lyrebird Health', imagePath: '/sponsor-logos/lyrebird-health.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'Claude', imagePath: '/sponsor-logos/claude.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'Boab AI', imagePath: '/sponsor-logos/boab-ai.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'Amber Electric', imagePath: '/sponsor-logos/amber-electric.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'Relevance.ai', imagePath: '/sponsor-logos/relevance-ai.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'Lovable', imagePath: '/sponsor-logos/lovable.png', size: 'small', category: 'AI & Tech Startups' },
  { name: 'Vercel', imagePath: '/sponsor-logos/vercel.png', size: 'medium', category: 'AI & Tech Startups' },
  { name: 'The Product Bus', imagePath: '/sponsor-logos/the-product-bus.png', size: 'small', category: 'AI & Tech Startups' },
];

// Game configuration constants
export const GAME_CONFIG = {
  MIN_LOGOS: 4,
  MAX_LOGOS: 6,
  MIN_SPAWN_DISTANCE: 20, // Minimum distance between logos (percentage)
  VELOCITY_Z_MIN: 0.5,
  VELOCITY_Z_MAX: 1.0,
  DRIFT_X_MIN: -0.15,
  DRIFT_X_MAX: 0.15,
  DRIFT_Y_MIN: -0.15,
  DRIFT_Y_MAX: 0.15,
  Z_FAR: 0, // Far from screen
  Z_NEAR: 100, // Close to screen (past this, logo disappears)
  SCALE_MIN: 0.15, // Start very small (far away)
  SCALE_MAX: 2.5, // Grow very large (close up)
  BASE_LOGO_SIZE: 80, // Base size in pixels
  HIT_FEEDBACK_DURATION: 2000, // ms
};

