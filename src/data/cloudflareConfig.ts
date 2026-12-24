export interface CloudflareD1Config {
  accountId: string;
  databaseId: string;
  apiToken: string;
  kvNamespaceId?: string;
  mode: 'local_sqlite' | 'cloudflare_d1_remote';
  isConfigured: boolean;
  lastSyncTimestamp?: string;
}

export const CLOUDFLARE_CONFIG_KEY = 'autoform_cloudflare_config_v1';

export const DEFAULT_CLOUDFLARE_CONFIG: CloudflareD1Config = {
  accountId: '',
  databaseId: '',
  apiToken: '',
  kvNamespaceId: '',
  mode: 'local_sqlite',
  isConfigured: false,
};

export function getCloudflareConfig(): CloudflareD1Config {
  try {
    const raw = localStorage.getItem(CLOUDFLARE_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Ensure apiToken is never read from or persisted in localStorage
      return { ...DEFAULT_CLOUDFLARE_CONFIG, ...parsed, apiToken: '' };
    }
  } catch (e) {
    console.error('Failed reading Cloudflare config', e);
  }
  return DEFAULT_CLOUDFLARE_CONFIG;
}

export function saveCloudflareConfig(config: CloudflareD1Config): void {
  try {
    // Explicitly exclude apiToken from localStorage for security
    const { apiToken, ...configToStore } = config;
    localStorage.setItem(CLOUDFLARE_CONFIG_KEY, JSON.stringify({ ...configToStore, apiToken: '' }));
  } catch (e) {
    console.error('Failed saving Cloudflare config', e);
  }
}

