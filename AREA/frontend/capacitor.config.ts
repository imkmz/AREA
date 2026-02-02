import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "io.ionic.starter",
  appName: "AREA",
  webDir: "dist",
  // Commenté pour utiliser le build statique au lieu du dev server
  // server: {
  //   url: "https://localhost:5173",
  //   cleartext: true,
  //   allowNavigation: [
  //     "localhost:*",
  //     "accounts.google.com",
  //     "*.googleapis.com",
  //     "*.google.com"
  //   ]
  // },
  plugins: {
    GoogleAuth: {
      scopes: ["profile", "email"],
      serverClientId: "165743124584-tjq8s8oc48vb8mk2ppgvkok8dr7no6jb.apps.googleusercontent.com",
      forceCodeForRefreshToken: true,
    },
  },
};

export default config;