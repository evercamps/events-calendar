import { getConfig } from '../core.js';
import { todayIn } from '../lib/dates.js';

export function shopLanguage(): string {
  return getConfig('shop.language', 'en');
}

export function shopTimezone(): string {
  return getConfig('shop.timezone', 'UTC');
}

export function today(): string {
  return todayIn(shopTimezone());
}

/** An address on this site, with its domain. */
export function absoluteUrl(homeUrl: string, path: string): string {
  return /^https?:\/\//i.test(path) ? path : `${homeUrl.replace(/\/$/, '')}${path}`;
}
