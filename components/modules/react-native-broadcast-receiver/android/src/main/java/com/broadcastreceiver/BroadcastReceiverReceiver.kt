package com.broadcastreceiver

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.WritableArray 

class BroadcastReceiverReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context?, intent: Intent?) {
      // Check if the intent is not null
      Log.e("BROADCAST_DEBUG", "=== ИСПОЛЬЗУЕТСЯ ЛОКАЛЬНАЯ ВЕРСИЯ БИБЛИОТЕКИ ===")
    if (intent != null) {
      // Get data from intent
      val data = getDataFromIntent(intent)
      Log.d(TAG, "Intent extras keys: ${intent.extras?.keySet()}")
      
      if (data != null) {
        val params = Arguments.createMap()
        params.putString(Constants.Action, intent.action)
        when (data) {
          is ResultData.StringData -> {
            // Handle the String case
            params.putString(Constants.DataProp, data.value)
          }

          is ResultData.MapData -> {
            // Handle the WritableMap case
            params.putMap(Constants.DataProp, data.map)
          }
          is ResultData.ArrayData -> {
            // Handle the WritableArray case
            params.putArray(Constants.DataProp, data.array)
          }
        }

        BroadcastReceiverImpl.sendEvent(Constants.BroadcastEventName, params)
      }
    }
  }

  sealed class ResultData {
    
    data class StringData(val value: String?) : ResultData()
    data class MapData(val map: WritableMap) : ResultData()
    data class ArrayData(val array: WritableArray) : ResultData() // Добавляем класс для массива
  }

  private fun getDataFromIntent(intent: Intent): ResultData? {    
    val action = intent.action
    val intentFilterMap = IntentConfiguration.getMap()
    Log.d(TAG, intentFilterMap.toString())
    if (intentFilterMap.containsKey(action)) {
      val dataKey = intentFilterMap[action]
      val valueData = Arguments.createMap()
      val dataArray = Arguments.createArray()
      Log.d(TAG, "MyTag intent action ${intent.extras.toString()}")
      if (!dataKey.isNullOrEmpty() && intent.extras?.containsKey(dataKey) == true) {
        val barcodeData = intent.extras?.get(dataKey)?.toString()?.trim() ?: ""  
        valueData.putString("value", barcodeData)   
      //  dataArray.pushMap(valueData)  
        // Добавляем ВСЕ extras из intent в объект
            intent.extras?.let { extras ->                
                for (key in extras.keySet()) { 
                    Log.d(TAG, "MyTag intent action ${extras.get(key)?.toString()}")                   
                    val value = extras.get(key)?.toString() ?: ""
                    val valueDatas = Arguments.createMap()
                   valueDatas.putString("value", value)  
                   dataArray.pushMap(valueDatas)   
                }
            }
        Log.d(TAG, "MyTag intent dataArray $dataArray")
        valueData.putString("data", dataArray.toString())   
        return ResultData.MapData(valueData)
       // return ResultData.StringData(barcodeData)
      } else {        
        // Create a WritableMap if there are no specific string requirements
        valueData.putString("value", "ШК не распознан") 
        return ResultData.MapData(valueData)
      }
    }
    return null
  }

  companion object {    
    const val TAG = "Receiver"
  }
}
