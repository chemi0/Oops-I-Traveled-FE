import { environment } from 'src/env/environment';

/**
 * Transforms localhost URLs to use the current environment's API host
 * Useful when URLs stored in database still reference localhost
 */
export function transformImageUrl(url: string | undefined): string {
  if (!url) {
    return '';
  }

  // If URL contains localhost, replace with current environment host
  if (url.includes('localhost:44333') || url.includes('https://localhost:44333')) {
    const baseUrl = environment.apiHost.replace('/api/', '');
    return url.replace(/https?:\/\/localhost:44333/, baseUrl);
  }

  // If URL is relative (starts with /), prepend the environment host
  if (url.startsWith('/')) {
    const baseUrl = environment.apiHost.replace('/api/', '');
    return baseUrl + url;
  }

  // Return as-is if already a full URL
  return url;
}
