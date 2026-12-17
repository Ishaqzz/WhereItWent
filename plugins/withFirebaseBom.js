// @ts-check
const { withProjectBuildGradle } = require('expo/config-plugins');

/**
 * Pins the Firebase Android BoM so `@react-native-firebase` v27 builds on
 * Expo SDK 58.
 *
 * Why: RNFB v27 defaults to Firebase Android BoM 35.x, whose `firebase-auth`
 * 25.0.0 is compiled with Kotlin 2.4 metadata. Expo SDK 58 (RN 0.88) builds
 * with Kotlin 2.2, so `:react-native-firebase_auth:compileReleaseKotlin`
 * fails with "Module was compiled with an incompatible version of Kotlin".
 * See https://github.com/invertase/react-native-firebase/issues/9418
 *
 * BoM 34.19.0 is the last BoM built with Kotlin <= 2.2 that v27 compiles
 * fine against. Remove this pin once the Expo SDK uses Kotlin >= 2.4.
 *
 * @type {import('expo/config-plugins').ConfigPlugin<{ bom: string }>}
 */
const withFirebaseBom = (config, { bom }) =>
  withProjectBuildGradle(config, (config) => {
    if (config.modResults.contents.includes(`bom: '${bom}'`)) {
      return config;
    }
    config.modResults.contents += `
project.ext {
  set('react-native', [versions: [firebase: [bom: '${bom}']]])
}
`;
    return config;
  });

module.exports = withFirebaseBom;