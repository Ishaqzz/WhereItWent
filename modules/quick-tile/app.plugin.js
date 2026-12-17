// @ts-check
const { withAndroidManifest } = require('expo/config-plugins');

const SERVICE_NAME = 'expo.modules.quicktile.TrackerTileService';

/**
 * Declares the WhereItWent Quick Settings tile in the app's AndroidManifest:
 *
 * <service
 *   android:name="expo.modules.quicktile.TrackerTileService"
 *   android:label="Tracker"
 *   android:icon="@mipmap/ic_launcher"
 *   android:permission="android.permission.BIND_QUICK_SETTINGS_TILE"
 *   android:exported="true">
 *   <intent-filter>
 *     <action android:name="android.service.quicksettings.action.QS_TILE" />
 *   </intent-filter>
 * </service>
 *
 * @type {import('expo/config-plugins').ConfigPlugin}
 */
const withQuickTile = (config) =>
  withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];
    if (!application) {
      throw new Error('withQuickTile: manifest has no <application> tag');
    }

    application.service = application.service || [];
    const alreadyDeclared = application.service.some(
      (service) => service.$?.['android:name'] === SERVICE_NAME,
    );
    if (alreadyDeclared) {
      return config;
    }

    application.service.push({
      $: {
        'android:name': SERVICE_NAME,
        'android:label': 'WhereItWent',
        'android:icon': '@mipmap/ic_launcher',
        'android:permission': 'android.permission.BIND_QUICK_SETTINGS_TILE',
        'android:exported': 'true',
      },
      'intent-filter': [
        {
          action: [
            {
              $: {
                'android:name':
                  'android.service.quicksettings.action.QS_TILE',
              },
            },
          ],
        },
      ],
    });

    return config;
  });

module.exports = withQuickTile;