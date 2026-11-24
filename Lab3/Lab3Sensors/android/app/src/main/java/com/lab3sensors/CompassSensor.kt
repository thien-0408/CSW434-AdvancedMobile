
package com.lab3sensors

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.os.Handler
import android.os.Looper

class CompassSensor(
    context: Context,
    private val onHeadingChanged: (Double) -> Unit
) : SensorEventListener {

    private val sensorManager =
        context.getSystemService(Context.SENSOR_SERVICE)
                as SensorManager

    private val accelerometer = sensorManager.getDefaultSensor(
        Sensor.TYPE_ACCELEROMETER
    )

    private val magnetometer = sensorManager.getDefaultSensor(
        Sensor.TYPE_MAGNETIC_FIELD
    )

    private val handler = Handler(Looper.getMainLooper())

    private var gravity: FloatArray? = null
    private var magnetic: FloatArray? = null
    private var isRunning = false

    fun start() {
        handler.post {
            if (isRunning) return@post

            val accel = accelerometer ?: return@post
            val mag = magnetometer ?: return@post

            val accelReady = sensorManager.registerListener(
                this,
                accel,
                SensorManager.SENSOR_DELAY_UI,
                handler
            )

            val magReady = sensorManager.registerListener(
                this,
                mag,
                SensorManager.SENSOR_DELAY_UI,
                handler
            )

            isRunning = accelReady && magReady

            if (!isRunning) {
                sensorManager.unregisterListener(this)
            }
        }
    }

    fun stop() {
        handler.post {
            isRunning = false
            sensorManager.unregisterListener(this)
            gravity = null
            magnetic = null
        }
    }

    override fun onSensorChanged(event: SensorEvent) {
        if (!isRunning) return

        when (event.sensor.type) {
            Sensor.TYPE_ACCELEROMETER -> {
                gravity = event.values.copyOf()
            }

            Sensor.TYPE_MAGNETIC_FIELD -> {
                magnetic = event.values.copyOf()
            }
        }

        calculateHeading()
    }

    private fun calculateHeading() {
        val gravityData = gravity ?: return
        val magneticData = magnetic ?: return

        val rotationMatrix = FloatArray(9)
        val orientation = FloatArray(3)

        val success = SensorManager.getRotationMatrix(
            rotationMatrix,
            null,
            gravityData,
            magneticData
        )

        if (success) {
            SensorManager.getOrientation(
                rotationMatrix,
                orientation
            )

            val degrees = Math.toDegrees(
                orientation[0].toDouble()
            )

            val heading = (degrees + 360.0) % 360.0

            onHeadingChanged(heading)
        }
    }

    override fun onAccuracyChanged(
        sensor: Sensor,
        accuracy: Int
    ) {
        // Not needed in this exercise
    }
}
