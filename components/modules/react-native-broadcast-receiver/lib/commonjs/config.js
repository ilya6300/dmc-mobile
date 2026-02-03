"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.defaultConfig = exports.Constants = void 0;
const defaultConfig = [
  //   {
  //     action: 'com.cipherlab.barcodebaseapi.PASS_DATA_2_APP',
  //     datakey: 'Decoder_Data',
  //   },
  //   {
  //     action: 'com.barcodeservice.broadcast.string',
  //     datakey: 'barcodedata',
  //   },
  //   {
  //     action: 'BROADCAST_BARCODE',
  //     datakey: 'BROADCAST_BARCODE_STRING',
  //   },
  //   {
  //     action: 'zebra.barcode',
  //     datakey: 'com.motorolasolutions.emdk.datawedge.data_string',
  //   },
  //   {
  //     action: 'com.honeywell.scantointent.intent.action.BARCODE',
  //     datakey: 'data',
  //   },
];
exports.defaultConfig = defaultConfig;
const BROADCAST_EVENT_NAME = 'BROADCAST_EVENT';
const Constants = {
  MODULE_NAME: 'RNBroadcastReceiver',
  DATA_PROP: 'data',
  BROADCAST_EVENT_NAME
};
exports.Constants = Constants;
//# sourceMappingURL=config.js.map