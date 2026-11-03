package com.nativemodulesapp

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.BatteryManager
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.modules.core.DeviceEventManagerModule

class BatteryModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

  private var receiver: BroadcastReceiver? = null

  override fun getName() = "BatteryModule"

  private fun levelFrom(intent: Intent?): Int {
    val level = intent?.getIntExtra(BatteryManager.EXTRA_LEVEL, -1) ?: -1
    val scale = intent?.getIntExtra(BatteryManager.EXTRA_SCALE, -1) ?: -1
    return if (level < 0 || scale <= 0) -1 else level * 100 / scale
  }

  /** Resolves the current battery percentage (0-100). */
  @ReactMethod
  fun getBatteryLevel(promise: Promise) {
    try {
      val intent = reactContext.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
      val pct = levelFrom(intent)
      if (pct < 0) promise.reject("E_BATTERY", "Battery level unavailable") else promise.resolve(pct)
    } catch (e: Exception) {
      promise.reject("E_BATTERY", e)
    }
  }

  /** Starts emitting "onBatteryChanged" events (percentage) whenever the level changes. */
  @ReactMethod
  fun startListening() {
    if (receiver != null) return
    receiver = object : BroadcastReceiver() {
      override fun onReceive(context: Context?, intent: Intent?) {
        val pct = levelFrom(intent)
        if (pct >= 0) {
          reactContext
              .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
              .emit("onBatteryChanged", pct)
        }
      }
    }
    reactContext.registerReceiver(receiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
  }

  @ReactMethod
  fun stopListening() {
    receiver?.let { reactContext.unregisterReceiver(it) }
    receiver = null
  }

  // Required by NativeEventEmitter
  @ReactMethod fun addListener(eventName: String) {}
  @ReactMethod fun removeListeners(count: Int) {}

  override fun invalidate() {
    stopListening()
    super.invalidate()
  }
}
