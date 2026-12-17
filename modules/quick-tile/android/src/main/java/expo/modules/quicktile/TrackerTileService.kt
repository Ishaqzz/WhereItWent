package expo.modules.quicktile

import android.app.PendingIntent
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.service.quicksettings.TileService

/**
 * Quick Settings tile that opens the Tracker app and asks for a fresh
 * mic session (tracker://add?mic=1).
 *
 * Declared in the app manifest by this module's config plugin
 * (app.plugin.js) with the QS_TILE intent filter and the
 * BIND_QUICK_SETTINGS_TILE permission.
 */
class TrackerTileService : TileService() {
  override fun onClick() {
    super.onClick()
    val intent =
      Intent(Intent.ACTION_VIEW, Uri.parse("tracker://add?mic=1")).setPackage(packageName)

    if (isLocked) {
      // Prompt to unlock first, then launch.
      unlockAndRun { launch(intent) }
    } else {
      launch(intent)
    }
  }

  private fun launch(intent: Intent) {
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      // Android 14+: Intent overload is deprecated; use PendingIntent.
      // FLAG_CANCEL_CURRENT so every tap produces a fresh session.
      val pendingIntent =
        PendingIntent.getActivity(
          this,
          0,
          intent,
          PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_CANCEL_CURRENT,
        )
      startActivityAndCollapse(pendingIntent)
    } else {
      @Suppress("DEPRECATION")
      startActivityAndCollapse(intent)
    }
  }
}