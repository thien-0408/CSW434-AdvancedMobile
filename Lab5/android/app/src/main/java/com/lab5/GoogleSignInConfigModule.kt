package com.lab5

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class GoogleSignInConfigModule(private val context: ReactApplicationContext) :
  ReactContextBaseJavaModule(context) {
  override fun getName() = "GoogleSignInConfig"

  @ReactMethod
  fun getWebClientId(promise: Promise) {
    val id = context.resources.getIdentifier("default_web_client_id", "string", context.packageName)
    promise.resolve(if (id == 0) null else context.getString(id))
  }
}
