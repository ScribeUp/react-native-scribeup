package com.rnscribeupsdk

import android.app.Activity
import android.content.Intent
import android.util.Log
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReactApplicationContext
import io.scribeup.scribeupsdk.SubscriptionManager
import java.lang.ref.WeakReference

/**
 * Forwards the `scribeup://{applicationId}/closeSafari` OAuth callback to the native SDK.
 *
 * Since native Android SDK 0.13.0 the SDK ships no exported components, so the host activity
 * receives this deep link and must pass it to [SubscriptionManager.handleDeepLink]. React Native
 * apps can't make that call themselves (the SDK is an `implementation` dependency of this
 * library), so this listens for the intents React Native hands to the host activity and forwards
 * them. The host app only needs the intent filter on its MainActivity.
 *
 * [SubscriptionManager.handleDeepLink] returns false for any URI that isn't the ScribeUp callback,
 * so forwarding every intent is safe.
 */
internal class ScribeupDeepLinkForwarder(
  private val reactContext: ReactApplicationContext
) : ActivityEventListener, LifecycleEventListener {

  companion object {
    private const val TAG = "Scribeup"

    // The launch intent already forwarded from onHostResume. Only the resume path uses it, because
    // activity.intent keeps returning the launch intent after later onNewIntent deliveries. Shared
    // across module instances so a JS reload doesn't forward the same launch intent twice.
    private var lastForwardedLaunchIntent: WeakReference<Intent>? = null
  }

  fun register() {
    reactContext.addActivityEventListener(this)
    reactContext.addLifecycleEventListener(this)
  }

  fun unregister() {
    reactContext.removeActivityEventListener(this)
    reactContext.removeLifecycleEventListener(this)
  }

  // Warm return: the Custom Tab redirects to the running (singleTask) host activity. Android
  // delivers each new intent once, so no de-duplication is needed here.
  override fun onNewIntent(intent: Intent) {
    forward(reactContext.currentActivity, intent)
  }

  // Cold return: the callback arrives as the intent that launched the host activity. Forward each
  // launch intent once, and skip a relaunch from recents, which replays the original intent.
  override fun onHostResume() {
    val activity = reactContext.currentActivity ?: return
    val intent = activity.intent ?: return
    if (intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0) return
    if (lastForwardedLaunchIntent?.get() === intent) return
    lastForwardedLaunchIntent = WeakReference(intent)
    forward(activity, intent)
  }

  override fun onHostPause() {}

  override fun onHostDestroy() {}

  override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {}

  private fun forward(activity: Activity?, intent: Intent?) {
    val uri = intent?.data ?: return
    try {
      SubscriptionManager.handleDeepLink(activity ?: reactContext, uri)
    } catch (e: Exception) {
      Log.e(TAG, "Error forwarding deep link: ${e.message}")
    }
  }
}
