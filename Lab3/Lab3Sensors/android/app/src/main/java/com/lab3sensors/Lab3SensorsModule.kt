
package com.lab3sensors

import android.content.Context
import android.nfc.NfcAdapter
import android.hardware.Sensor
import android.hardware.SensorManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactApplicationContext

class Lab3SensorsModule(
    private val context: ReactApplicationContext
) : NativeLab3SensorsSpec(context) {

    @Volatile
    private var destroyed = false

    // Compass
    private val compassSensor = CompassSensor(context) { heading ->
        if (!destroyed) {
            val data = Arguments.createMap()

            data.putDouble("heading", heading)

            emitOnCompassChanged(data)
        }
    }

    // NFC
    private val nfcReader = NfcReader(
        context,

        onStatus = { status ->
            if (!destroyed) {
                val data = Arguments.createMap()

                data.putString("status", status)

                emitOnNfcStatus(data)
            }
        },

        onTag = { tagId, technologies, content ->
            if (!destroyed) {
                val data = Arguments.createMap()

                data.putString("tagId", tagId)
                data.putString("technologies", technologies)
                data.putString("content", content)

                emitOnNfcTag(data)
            }
        }
    )

    override fun getName(): String {
        return NAME
    }

    override fun getNfcStatus(): String {
        val adapter = NfcAdapter.getDefaultAdapter(context)

        if (adapter == null) {
            return "NFC is not supported"
        }

        if (!adapter.isEnabled) {
            return "NFC is disabled"
        }

        return "NFC is ready"
    }

    override fun getCompassStatus(): String {
        val sensorManager = context.getSystemService(
            Context.SENSOR_SERVICE
        ) as SensorManager

        val magnetometer = sensorManager.getDefaultSensor(
            Sensor.TYPE_MAGNETIC_FIELD
        )

        val accelerometer = sensorManager.getDefaultSensor(
            Sensor.TYPE_ACCELEROMETER
        )

        if (magnetometer == null) {
            return "Magnetometer is not supported"
        }

        if (accelerometer == null) {
            return "Accelerometer is not supported"
        }

        return "Compass is ready"
    }

    override fun startCompass() {
        compassSensor.start()
    }

    override fun stopCompass() {
        compassSensor.stop()
    }

    override fun startNfc() {
        nfcReader.start()
    }

    override fun stopNfc() {
        nfcReader.stop()
    }


    override fun simulateNfcTag() {
        if (!BuildConfig.DEBUG || destroyed) return

        val statusData = Arguments.createMap()

        statusData.putString(
            "status",
            "DEMO - Simulated NFC data"
        )

        emitOnNfcStatus(statusData)

        val data = Arguments.createMap()

        data.putString("tagId", "04:A1:B2:C3:D4:E5:F6")
        data.putString("technologies", "NfcA\nNdef")
        data.putString("content", "Hello NFC - CSW434 Lab 3")

        emitOnNfcTag(data)
    }


    override fun invalidate() {
        destroyed = true

        compassSensor.stop()
        nfcReader.stop()

        super.invalidate()
    }

    companion object {
        const val NAME = "NativeLab3Sensors"
    }
}
