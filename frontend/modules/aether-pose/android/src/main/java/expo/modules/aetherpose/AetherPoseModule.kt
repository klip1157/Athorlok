package expo.modules.aetherpose

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.net.Uri
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.pose.PoseDetection
import com.google.mlkit.vision.pose.PoseLandmark
import com.google.mlkit.vision.pose.defaults.PoseDetectorOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

class AetherPoseModule : Module() {
  private val detector by lazy {
    val options = PoseDetectorOptions.Builder()
      .setDetectorMode(PoseDetectorOptions.STREAM_MODE)
      .build()
    PoseDetection.getClient(options)
  }

  override fun definition() = ModuleDefinition {
    Name("AetherPose")

    AsyncFunction("detect") { uri: String, promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.reject("NO_CONTEXT", "React context is not ready", null)
        return@AsyncFunction
      }

      try {
        val image = InputImage.fromFilePath(context, Uri.parse(uri))
        detector.process(image)
          .addOnSuccessListener { pose ->
            val landmarks = pose.allPoseLandmarks
              .sortedBy { it.landmarkType }
              .map { landmark ->
                mapOf(
                  "x" to (landmark.position.x / image.width.toFloat()).toDouble(),
                  "y" to (landmark.position.y / image.height.toFloat()).toDouble(),
                  "score" to landmark.inFrameLikelihood.toDouble()
                )
              }
            val visible = landmarks.count { (it["score"] as Double) >= 0.45 }
            promise.resolve(
              mapOf(
                "detected" to (visible >= 8),
                "width" to image.width,
                "height" to image.height,
                "landmarks" to landmarks
              )
            )
          }
          .addOnFailureListener { error ->
            promise.reject("POSE_FAILED", error.message, error)
          }
      } catch (error: Exception) {
        promise.reject("POSE_FAILED", error.message, error)
      }
    }

    AsyncFunction("readTemperature") { promise: Promise ->
      val context = appContext.reactContext
      if (context == null) {
        promise.resolve(null)
        return@AsyncFunction
      }
      val manager = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
      val sensor = manager.getDefaultSensor(Sensor.TYPE_AMBIENT_TEMPERATURE)
      if (sensor == null) {
        promise.resolve(null)
        return@AsyncFunction
      }

      val latch = CountDownLatch(1)
      var reading: Double? = null
      val listener = object : SensorEventListener {
        override fun onSensorChanged(event: SensorEvent) {
          reading = event.values.firstOrNull()?.toDouble()
          latch.countDown()
          manager.unregisterListener(this)
        }
        override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
      }
      manager.registerListener(listener, sensor, SensorManager.SENSOR_DELAY_NORMAL)
      Thread {
        latch.await(800, TimeUnit.MILLISECONDS)
        manager.unregisterListener(listener)
        promise.resolve(reading)
      }.start()
    }
  }
}
