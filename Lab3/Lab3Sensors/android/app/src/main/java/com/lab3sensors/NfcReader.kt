
package com.lab3sensors

import android.app.Activity
import android.nfc.NfcAdapter
import android.nfc.NdefRecord
import android.nfc.Tag
import android.nfc.tech.Ndef
import android.os.Handler
import android.os.Looper
import com.facebook.react.bridge.ReactApplicationContext

class NfcReader(
    private val context: ReactApplicationContext,
    private val onStatus: (String) -> Unit,
    private val onTag: (String, String, String) -> Unit
) : NfcAdapter.ReaderCallback {

    private val handler = Handler(Looper.getMainLooper())

    private var readerActivity: Activity? = null

    @Volatile
    private var isRunning = false

    fun start() {
        handler.post {
            if (isRunning) return@post

            val adapter = NfcAdapter.getDefaultAdapter(context)

            if (adapter == null) {
                onStatus("NFC is not supported")
                return@post
            }

            if (!adapter.isEnabled) {
                onStatus("NFC is disabled")
                return@post
            }

            val activity = context.currentActivity

            if (activity == null) {
                onStatus("Activity is not available")
                return@post
            }

            val flags =
                NfcAdapter.FLAG_READER_NFC_A or
                NfcAdapter.FLAG_READER_NFC_B or
                NfcAdapter.FLAG_READER_NFC_F or
                NfcAdapter.FLAG_READER_NFC_V

            try {
                readerActivity = activity
                isRunning = true

                adapter.enableReaderMode(
                    activity,
                    this,
                    flags,
                    null
                )

                onStatus("Ready to scan NFC tag")
            } catch (e: Exception) {
                isRunning = false
                readerActivity = null
                onStatus("Unable to start NFC reader")
            }
        }
    }

    fun stop() {
        handler.post {
            isRunning = false

            val activity = readerActivity
            readerActivity = null

            if (activity != null) {
                try {
                    NfcAdapter.getDefaultAdapter(context)
                        ?.disableReaderMode(activity)
                } catch (e: Exception) {
                    // Reader is already unavailable
                }
            }
        }
    }

    override fun onTagDiscovered(tag: Tag) {
        if (!isRunning) return

        val tagId = toHex(tag.id)

        val technologies = tag.techList.joinToString("\n") {
            it.substringAfterLast(".")
        }

        val content = readNdef(tag)

        if (isRunning) {
            onTag(tagId, technologies, content)
        }
    }

    private fun readNdef(tag: Tag): String {
        return try {
            val ndef = Ndef.get(tag)
                ?: return "This tag does not support NDEF"

            val message = ndef.cachedNdefMessage
                ?: return "No NDEF message found"

            message.records.joinToString("\n") {
                decodeRecord(it)
            }.ifBlank {
                "Empty NDEF content"
            }

        } catch (e: Exception) {
            "Unable to read NDEF content"
        }
    }

    private fun decodeRecord(record: NdefRecord): String {
        val payload = record.payload

        if (
            record.tnf == NdefRecord.TNF_WELL_KNOWN &&
            record.type.contentEquals(NdefRecord.RTD_TEXT)
        ) {
            if (payload.isEmpty()) return ""

            val status = payload[0].toInt() and 0xFF
            val languageLength = status and 0x3F

            val charset = if ((status and 0x80) == 0) {
                Charsets.UTF_8
            } else {
                Charsets.UTF_16
            }

            val textStart = languageLength + 1

            if (textStart > payload.size) {
                return "Invalid text record"
            }

            return payload.copyOfRange(
                textStart,
                payload.size
            ).toString(charset)
        }

        val uri = record.toUri()

        if (uri != null) {
            return uri.toString()
        }

        return "Raw HEX: ${toHex(payload)}"
    }

    private fun toHex(bytes: ByteArray): String {
        return bytes.joinToString(":") {
            "%02X".format(it.toInt() and 0xFF)
        }
    }
}
