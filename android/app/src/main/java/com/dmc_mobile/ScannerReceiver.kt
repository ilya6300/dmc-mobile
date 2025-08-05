package com.dmc_mobile
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class ScannerReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        val extras = intent.extras
        Log.d("ScannerReceiver", "Intent: ${intent.toUri(0)}") 
        Log.d("ScannerReceiver", "Action: $action")
        Log.d("ScannerReceiver", "Extras: ${extras?.keySet()}")
        extras?.keySet()?.forEach { key ->
            Log.d("ScannerReceiver", "Key: $key, Value: ${extras.get(key)}")
        }
    }
}
