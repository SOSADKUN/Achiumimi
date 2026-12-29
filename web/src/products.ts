import mascot from './assets/TinyMate.webp';
const configuredUrl = (import.meta.env.VITE_TINYMATE_DOWNLOAD_URL || '').trim();
function installerUrl(value: string): string {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}
export const products = [{id:'tinymate',name:'TinyMate',tagline:'Your tiny office companion.',image:mascot,downloadUrl:installerUrl(configuredUrl)}];
