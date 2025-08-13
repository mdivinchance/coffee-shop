import { en } from './en.js';
import { fr } from './fr.js';
import { rw } from './rw.js';
import { sw } from './sw.js';

export const translations = {
  en,
  fr,
  rw,
  sw
};

export const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'rw', name: 'Kinyarwanda', flag: '🇷🇼' },
  { code: 'sw', name: 'Kiswahili', flag: '🇹🇿' }
];

export const defaultLanguage = 'en';
