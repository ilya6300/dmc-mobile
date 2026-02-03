package com.broadcastreceiver

import android.util.Log
import com.facebook.react.BuildConfig
import com.facebook.react.bridge.*

class BroadcastReceiverModule(reactContext: ReactApplicationContext) :
  NativeBroadcastReceiverSpec(reactContext), LifecycleEventListener {
  private var implementtation = BroadcastReceiverImpl(reactContext)
  private var name = implementtation.name
  Log.i("MyTag", "MyTag")
  init {
    Log.i("MyTag", "MyTag")
    reactContext.addLifecycleEventListener(
      this
    )
  }

  override fun getName(): String {
    Log.d("MyTag", "MyTag")
    return implementtation.name
  }

  // Example method
  // See https://reactnative.dev/docs/native-modules-android
  fun multiply(a: Double, b: Double, promise: Promise) {
    Log.d("MyTag", "MyTag")
    implementtation.multiply(a, b, promise)
  }

  override fun setIntentConfig(args: ReadableArray, promise: Promise) {
    Log.d("MyTag", "MyTag")
    implementtation.setIntentConfig(args, promise)
  }

  override fun getPhoneID(promise: Promise) {
    Log.d("MyTag", "MyTag")
    implementtation.getPhoneID(promise)
  }

  //region: LifecycleEventListener
  override fun onHostResume() {
    if (BuildConfig.DEBUG) Log.d(name, "onHostResume: register Application receivers")
    implementtation.registerBroadcastReceiver()
  }

  override fun onHostPause() {
    if (BuildConfig.DEBUG) Log.d(name, "onHostPause: unregister receivers")
    implementtation.unregisterBroadcastReceiver()
  }

  override fun onHostDestroy() {
    if (BuildConfig.DEBUG) Log.d(name, "onHostDestroy: Destroy host")
  }
  //endregion
}
