// iOS 27 arrête au lancement une app compilée avec son SDK qui n'adopte pas le cycle de vie par « scènes ».
// On déclare la scène (déléguée fournie par Expo) et on retire de l'AppDelegate la création de la fenêtre,
// que la déléguée de scène fait désormais. À placer en tête des plugins d'app.json : il modifie ainsi
// l'AppDelegate après les autres plugins (Firebase s'ancre sur startReactNative).
const { withAppDelegate, withInfoPlist } = require('expo/config-plugins');

const FENETRE = /^[ \t]*window = UIWindow\(frame: UIScreen\.main\.bounds\)\n/m;
const DEMARRAGE = /^[ \t]*factory\.startReactNative\([^)]*\)\n/m;
const CLASSE = 'class AppDelegate: ExpoAppDelegate {';

module.exports = function cycleDeVieScenes(config) {
  config = withInfoPlist(config, (c) => {
    c.modResults.UIApplicationSceneManifest = {
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [
          { UISceneConfigurationName: 'Default Configuration', UISceneDelegateClassName: 'EXExpoAppSceneDelegate' },
        ],
      },
    };
    return c;
  });
  return withAppDelegate(config, (c) => {
    let source = c.modResults.contents;
    for (const motif of [FENETRE, DEMARRAGE, CLASSE]) {
      if (!(typeof motif === 'string' ? source.includes(motif) : motif.test(source))) {
        throw new Error(`cycle-de-vie-scenes : AppDelegate inattendu, introuvable : ${motif}`);
      }
    }
    source = source
      .replace(FENETRE, '')
      .replace(DEMARRAGE, '')
      .replace(CLASSE, 'class AppDelegate: ExpoAppDelegate, ExpoReactNativeFactoryProvider {');
    c.modResults.contents = source;
    return c;
  });
};
