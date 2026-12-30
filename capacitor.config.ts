/**
 * Capacitor Android Configuration for TAX SAHAY
 *
 * `server.androidScheme: 'https'` ensures Firebase Auth and Cloud Firestore
 * network calls originate from an HTTPS context inside Android WebView.
 */
const config = {
  appId: 'edu.acharya.taxsahay',
  appName: 'TAX SAHAY',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
