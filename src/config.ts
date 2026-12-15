import { Category, Difficulty, SessionDuration } from './types';

export const PROJECT_NAME = 'SkillSwap';
export const PROJECT_TAGLINE = 'Teach one hour. Learn one hour. Keep every credit honest.';
export const DEVELOPER_ROLL_NUMBER = '2601030070';

export const STORAGE_KEY = 'skillswap_peer_state_v1';
export const THEME_STORAGE_KEY = 'skillswap_peer_theme_v1';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export const CATEGORIES: Category[] = [
  'Programming',
  'Web Development',
  'Design',
  'Communication',
  'Academics',
  'Video Editing',
  'Productivity',
];

export const DIFFICULTIES: Difficulty[] = ['Beginner', 'Intermediate', 'Advanced'];
export const DURATIONS: SessionDuration[] = [30, 60];
