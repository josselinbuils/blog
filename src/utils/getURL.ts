import { BASE_URL } from '../constants.ts';

export function getURL(url: string): string {
  return url.startsWith('/') ? `${BASE_URL}${url}` : url;
}
