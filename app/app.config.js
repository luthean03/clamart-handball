// Sur EAS Build, les fichiers Firebase ne sont pas dans le dépôt (ignorés par git) : ils sont fournis par les
// variables d'environnement fichier du projet Expo, GOOGLE_SERVICES_JSON (Android) et GOOGLE_SERVICE_INFO_PLIST (iOS).
// En local, on garde ./google-services.json et ./GoogleService-Info.plist.
// IOS_BUNDLE_IDENTIFIER (facultatif) remplace l'identifiant iOS, par exemple pour des builds de test sur un compte
// Apple emprunté, sans y lier l'identifiant définitif.
module.exports = ({ config }) => ({
  ...config,
  ios: {
    ...config.ios,
    bundleIdentifier: process.env.IOS_BUNDLE_IDENTIFIER || config.ios.bundleIdentifier,
    googleServicesFile: process.env.GOOGLE_SERVICE_INFO_PLIST ?? config.ios.googleServicesFile,
  },
  android: {
    ...config.android,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? config.android.googleServicesFile,
  },
});
