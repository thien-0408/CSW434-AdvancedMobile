package com.nativemodulesapp

import android.provider.Settings
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.UiThreadUtil

/** Adjusts brightness for this app's window only (no WRITE_SETTINGS permission needed). */
class BrightnessModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  override fun getName() = "BrightnessModule"

  /** @param value 0.0 - 1.0 */
  @ReactMethod
  fun setBrightness(value: Double, promise: Promise) {
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("E_NO_ACTIVITY", "No current activity")
      return
    }
    val v = value.coerceIn(0.0, 1.0).toFloat()
    UiThreadUtil.runOnUiThread {
      val lp = activity.window.attributes
      lp.screenBrightness = v
      activity.window.attributes = lp
      promise.resolve(v.toDouble())
    }
  }

  /** Current window brightness (0.0 - 1.0); falls back to the system value when unset. */
  @ReactMethod
  fun getBrightness(promise: Promise) {
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("E_NO_ACTIVITY", "No current activity")
      return
    }
    UiThreadUtil.runOnUiThread {
      var b = activity.window.attributes.screenBrightness
      if (b < 0) {
        b = try {
          Settings.System.getInt(activity.contentResolver, Settings.System.SCREEN_BRIGHTNESS) / 255f
        } catch (e: Exception) {
          0.5f
        }
      }
      promise.resolve(b.toDouble())
    }
  }
}
