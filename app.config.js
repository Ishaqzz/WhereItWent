// Dynamic app config layered on top of app.json.
//
// google-services.json is gitignored, and EAS Build only uploads git-tracked
// files. On cloud builds the file is provided as the secret file environment
// variable GOOGLE_SERVICES_JSON (set via `eas env:set --type file`), which EAS
// materializes as a path on the build runner. Locally we fall back to the file
// in the project root.
const appJson = require('./app.json');

module.exports = () => ({
  ...appJson,
  expo: {
    ...appJson.expo,
    android: {
      ...appJson.expo.android,
      googleServicesFile:
        process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
    },
  },
});