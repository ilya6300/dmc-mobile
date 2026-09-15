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
        val extra = intent.extras?.get(dataKey)
        val payloadBytes: ByteArray = when (extra) {
          is ByteArray -> extra
          is String -> extra.toByteArray(Charsets.ISO_8859_1)
          null -> ByteArray(0)
          else -> extra.toString().toByteArray(Charsets.ISO_8859_1)
        }
        val leadingInBarcode = if (payloadBytes.isEmpty()) {
          false
        } else {
          isLeadingFnc1Byte(payloadBytes[0])
        }
        val fnc1OtherSource = findLeadingFnc1InOtherExtras(intent, dataKey)
        val fnc1FromOtherExtras = fnc1OtherSource != null
        val firstByteLog = if (payloadBytes.isEmpty()) "none" else (payloadBytes[0].toInt() and 0xFF).toString()
        var barcodeData = when {
          payloadBytes.isEmpty() && extra is String -> extra
          payloadBytes.isEmpty() -> ""
          leadingInBarcode && extra is String -> extra.substring(1)
          extra is String -> extra
          leadingInBarcode -> String(payloadBytes, 1, payloadBytes.size - 1, Charsets.ISO_8859_1)
          else -> String(payloadBytes, Charsets.ISO_8859_1)
        }
        val aimLen = aimCodeIdPrefixLength(barcodeData)
        val aimPrefix = if (aimLen == 3) barcodeData.substring(0, aimLen) else ""
        val aimPrefixLog = if (aimLen > 0) aimPrefix else "none"
        if (aimLen > 0) {
          barcodeData = barcodeData.substring(aimLen)
        }
        val leadingGs1DataMatrixAim = isGs1DataMatrixAimPrefix(aimPrefix)
        val fnc1 = leadingInBarcode || leadingGs1DataMatrixAim || fnc1FromOtherExtras
        Log.d(
          TAG,
          "$$$ leading FNC1 check firstByte=$firstByteLog leadingInBarcode=$leadingInBarcode aimPrefix=$aimPrefixLog gs1DmAim=$leadingGs1DataMatrixAim otherExtrasSource=${fnc1OtherSource ?: "none"} fnc1=$fnc1"
        )
        valueData.putString("value", barcodeData)
        valueData.putBoolean("fnc1", fnc1)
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

  private fun isLeadingFnc1Byte(first: Byte): Boolean {
    val firstByte = first.toInt() and 0xFF
    return firstByte == 0x1D || firstByte == 0xE8 || firstByte == 0xF1
  }

  /**
   * AIM Code ID (ISO/IEC 15424): ] + 2 символа, например ]d2, ]e0, ]x0.
   * Срезается для любой символогии; fnc1 выставляется только для ]d2.
   */
  private fun aimCodeIdPrefixLength(value: String): Int {
    if (value.length < 3 || value[0] != ']') {
      return 0
    }
    val c1 = value[1]
    val c2 = value[2]
    if (!c1.isLetterOrDigit() || !c2.isLetterOrDigit()) {
      return 0
    }
    return 3
  }

  private fun isGs1DataMatrixAimPrefix(prefix: String): Boolean {
    return prefix.length == 3 && prefix.lowercase() == "]d2"
  }

  /** GS1 Data Matrix AIM в других extras (только ]d2 / d2). */
  private fun isAimIdentifier(value: String): Boolean {
    val trimmed = value.trim()
    if (trimmed.length > 40) {
      return false
    }
    if (trimmed.length == 3 && isGs1DataMatrixAimPrefix(trimmed)) {
      return true
    }
    if (trimmed.length == 2) {
      return trimmed.lowercase() == "d2"
    }
    return false
  }

  private fun shortValueIndicatesLeadingFnc1(value: String): Boolean {
    return isAimIdentifier(value)
  }

  /** Returns extra key if leading FNC1 found outside dataKey; never scans barcode tail GS. */
  private fun findLeadingFnc1InOtherExtras(intent: Intent, dataKey: String): String? {
    val extras = intent.extras ?: return null
    for (key in extras.keySet()) {
      if (key == dataKey) {
        continue
      }
      val other = extras.get(key) ?: continue
      when (other) {
        is ByteArray -> {
          if (other.isNotEmpty() && isLeadingFnc1Byte(other[0])) {
            return key
          }
        }
        is String -> {
          if (other.length <= 40 && shortValueIndicatesLeadingFnc1(other)) {
            return key
          }
        }
        else -> {
          val asString = other.toString()
          if (asString.length <= 40 && shortValueIndicatesLeadingFnc1(asString)) {
            return key
          }
        }
      }
    }
    return null
  }

  companion object {    
    const val TAG = "Receiver"
  }
}
