package com.lab5

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class NotificationModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = "NotificationModule"

  @ReactMethod
  fun displayNotification(title: String, body: String, userId: String, noteId: String, tag: String) {
    val manager = context.getSystemService(NotificationManager::class.java) ?: return
    if (!manager.areNotificationsEnabled()) return

    val uri = Uri.Builder().scheme("lab5").authority("notes").appendPath(userId).appendPath(noteId).build()
    val intent = Intent(Intent.ACTION_VIEW, uri, context, MainActivity::class.java)
      .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    val openNotes = PendingIntent.getActivity(
      context, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )

    @Suppress("DEPRECATION")
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(context, context.getString(R.string.notes_channel_id))
    } else {
      Notification.Builder(context).setPriority(Notification.PRIORITY_HIGH)
    }

    val notification = builder
      .setSmallIcon(R.drawable.ic_note_notification)
      .setContentTitle(title)
      .setContentText(body)
      .setStyle(Notification.BigTextStyle().bigText(body))
      .setContentIntent(openNotes)
      .setAutoCancel(true)
      .build()
    manager.notify(tag, 0, notification)
  }

  companion object {
    fun createChannel(context: Context) {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        val manager = context.getSystemService(NotificationManager::class.java) ?: return
        manager.createNotificationChannel(NotificationChannel(
          context.getString(R.string.notes_channel_id),
          context.getString(R.string.notes_channel_name),
          NotificationManager.IMPORTANCE_HIGH,
        ))
      }
    }
  }
}
