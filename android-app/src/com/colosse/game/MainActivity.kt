package com.colosse.game

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.VibrationAttributes
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.util.Base64
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import java.io.File
import java.io.FileOutputStream

class MainActivity : Activity() {
    private var webView: WebView? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        hideSystemUI()

        val wv = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#E6F2FF"))
            setLayerType(View.LAYER_TYPE_HARDWARE, null)
            isHapticFeedbackEnabled = true
            isFocusable = true
            isFocusableInTouchMode = true
        }

        wv.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            allowFileAccess = true
            allowContentAccess = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
            useWideViewPort = true
            loadWithOverviewMode = true
        }

        wv.webChromeClient = WebChromeClient()
        wv.webViewClient = WebViewClient()
        wv.addJavascriptInterface(AndroidBridge(this, wv), "AndroidApp")

        webView = wv
        setContentView(wv)
        wv.loadUrl("file:///android_asset/index.html")
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemUI()
    }

    @Suppress("DEPRECATION")
    private fun hideSystemUI() {
        window.decorView.systemUiVisibility = (
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                or View.SYSTEM_UI_FLAG_FULLSCREEN
                or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            )
    }

    override fun onPause() {
        super.onPause()
        webView?.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView?.onResume()
        hideSystemUI()
    }

    @Deprecated("Deprecated in Java")
    @Suppress("DEPRECATION")
    override fun onBackPressed() {
        val wv = webView
        if (wv != null && wv.canGoBack()) {
            wv.goBack()
        } else {
            super.onBackPressed()
        }
    }

    class AndroidBridge(
        private val activity: Activity,
        private val webView: WebView
    ) {
        private fun getVibrator(): Vibrator? {
            return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val vm = activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                vm?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                activity.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
        }

        private fun fireEffect(effect: VibrationEffect?, fallbackMs: Long, isShortTap: Boolean) {
            activity.runOnUiThread {
                try {
                    if (isShortTap) {
                        webView.performHapticFeedback(
                            HapticFeedbackConstants.VIRTUAL_KEY,
                            HapticFeedbackConstants.FLAG_IGNORE_GLOBAL_SETTING
                        )
                    }
                    val v = getVibrator() ?: return@runOnUiThread
                    if (!v.hasVibrator()) return@runOnUiThread

                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && effect != null) {
                        val attrs = VibrationAttributes.Builder()
                            .setUsage(VibrationAttributes.USAGE_TOUCH)
                            .build()
                        v.vibrate(effect, attrs)
                    } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && effect != null) {
                        val audioAttrs = AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_GAME)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build()
                        @Suppress("DEPRECATION")
                        v.vibrate(effect, audioAttrs)
                    } else {
                        @Suppress("DEPRECATION")
                        v.vibrate(fallbackMs)
                    }
                } catch (_: Throwable) {
                }
            }
        }

        @JavascriptInterface
        fun vibrate(ms: Int) {
            val dur = ms.coerceIn(12, 320).toLong()
            val amp = when {
                dur >= 70 -> 255
                dur >= 35 -> 210
                else -> 170
            }
            val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                VibrationEffect.createOneShot(dur, amp)
            } else {
                null
            }
            fireEffect(effect, dur, dur <= 28)
        }

        @JavascriptInterface
        fun vibratePattern(csv: String?) {
            if (csv.isNullOrBlank()) return
            try {
                val parts = csv.split(",")
                val timings = LongArray(parts.size + 1)
                val amps = IntArray(parts.size + 1)
                timings[0] = 0L
                amps[0] = 0
                for (i in parts.indices) {
                    val d = parts[i].trim().toLong().coerceIn(10L, 350L)
                    timings[i + 1] = d
                    amps[i + 1] = if (i % 2 == 0) 255 else 0
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    fireEffect(VibrationEffect.createWaveform(timings, amps, -1), 120L, false)
                }
            } catch (_: Throwable) {
            }
        }

        @JavascriptInterface
        fun shareImage(dataUrl: String?, filename: String?) {
            try {
                if (dataUrl == null || !dataUrl.contains(",")) return
                val base64 = dataUrl.substring(dataUrl.indexOf(',') + 1)
                val bytes = Base64.decode(base64, Base64.DEFAULT)
                val out = File(activity.externalCacheDir, filename ?: "colosse.png")
                FileOutputStream(out).use { it.write(bytes) }

                val share = Intent(Intent.ACTION_SEND).apply {
                    type = "image/png"
                    putExtra(Intent.EXTRA_TEXT, "Mon score sur COLOSSE ! Tu peux détruire plus grand ?")
                    putExtra(Intent.EXTRA_STREAM, Uri.fromFile(out))
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                val chooser = Intent.createChooser(share, "Partager COLOSSE").apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                activity.startActivity(chooser)
            } catch (_: Throwable) {
                activity.runOnUiThread {
                    Toast.makeText(activity, "Image sauvegardée !", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }
}
