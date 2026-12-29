import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.songant.tossstudy',
  appName: '토스공부',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
