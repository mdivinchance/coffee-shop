import { en } from './en';
import { fr } from './fr';
import { rw } from './rw';
import { sw } from './sw';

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
