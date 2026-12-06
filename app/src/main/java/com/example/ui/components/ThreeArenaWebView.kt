package com.example.ui.components

import android.annotation.SuppressLint
import android.graphics.Color
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.audio.KyorugiAudioEngine
import java.io.IOException

private const val ASSET_ORIGIN = "https://appassets.androidplatform.net"

private class KyorugiJsBridge(
    private val onState: (String) -> Unit,
    private val audioEngine: KyorugiAudioEngine,
) {
    @JavascriptInterface
    fun onMatchState(json: String) {
        onState(json)
    }

    @JavascriptInterface
    fun playClip(name: String, volume: Float) {
        audioEngine.playClip(name, volume)
    }

    @JavascriptInterface
    fun speakReferee(text: String) {
        audioEngine.speakReferee(text)
    }

    @JavascriptInterface
    fun startMusic() {
        audioEngine.startMusic()
    }

    @JavascriptInterface
    fun stopMusic() {
        audioEngine.stopMusic()
    }

    @JavascriptInterface
    fun setMusicIntensity(intensity: Float) {
        audioEngine.setMusicIntensity(intensity)
    }

    @JavascriptInterface
    fun setSoundEnabled(enabled: Boolean) {
        audioEngine.setSoundEnabled(enabled)
    }

    @JavascriptInterface
    fun setMusicEnabled(enabled: Boolean) {
        audioEngine.setMusicEnabled(enabled)
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun ThreeArenaWebView(
    modifier: Modifier = Modifier,
    onWebViewReady: (WebView) -> Unit,
    onPageLoaded: () -> Unit,
    onMatchStateJson: (String) -> Unit,
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val audioEngine = remember { KyorugiAudioEngine(context) }

    val webView = remember {
        WebView(context).apply {
            setBackgroundColor(Color.parseColor("#060A14"))
            setLayerType(View.LAYER_TYPE_HARDWARE, null)
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            overScrollMode = View.OVER_SCROLL_NEVER

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                allowFileAccess = false
                allowContentAccess = false
                mediaPlaybackRequiresUserGesture = false
                cacheMode = WebSettings.LOAD_NO_CACHE
                useWideViewPort = true
                loadWithOverviewMode = true
            }

            addJavascriptInterface(
                KyorugiJsBridge(
                    onState = { json -> post { onMatchStateJson(json) } },
                    audioEngine = audioEngine,
                ),
                "AndroidBridge",
            )

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest,
                ): WebResourceResponse? {
                    val uri = request.url
                    if (uri.scheme == "https" && uri.host == "appassets.androidplatform.net") {
                        val path = uri.path?.removePrefix("/assets/")?.removePrefix("/") ?: return null
                        val mime = when {
                            path.endsWith(".html") -> "text/html"
                            path.endsWith(".js") -> "application/javascript"
                            path.endsWith(".css") -> "text/css"
                            path.endsWith(".json") -> "application/json"
                            path.endsWith(".png") -> "image/png"
                            else -> "application/octet-stream"
                        }
                        return try {
                            val stream = context.assets.open(path)
                            WebResourceResponse(mime, "UTF-8", stream)
                        } catch (_: IOException) {
                            null
                        }
                    }
                    return super.shouldInterceptRequest(view, request)
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    onPageLoaded()
                }
            }

            loadUrl("$ASSET_ORIGIN/assets/index.html")
        }
    }

    DisposableEffect(lifecycleOwner, webView) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_PAUSE) {
                audioEngine.stopMusic()
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onWebViewReady(webView)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            audioEngine.release()
            webView.removeJavascriptInterface("AndroidBridge")
            webView.destroy()
        }
    }

    AndroidView(
        factory = { webView },
        modifier = modifier,
    )
}
