import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nexora.focusrpg',
  appName: 'NEXORA',
  webDir: 'dist',
  server: { androidScheme: 'https' },
  android: { backgroundColor: '#04040C' },
  plugins: {
    SplashScreen: { launchShowDuration: 1500, launchAutoHide: true, backgroundColor: '#04040C', showSpinner: false },
    LocalNotifications: { iconColor: '#00D2FF', sound: 'default' }
  }
};

export default config;
