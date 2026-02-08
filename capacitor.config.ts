import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.d8f1090789e94f6d97389031610b721c',
  appName: 'Golden Goat Albania',
  webDir: 'dist',
  server: {
    url: 'https://d8f10907-89e9-4f6d-9738-9031610b721c.lovableproject.com?forceHideBadge=true',
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
  },
  ios: {
    contentInset: 'automatic',
  },
};

export default config;
