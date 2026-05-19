class broadcast {
  broadcast_data = [
    {
      action: 'scan.rcv.message',
      datakey: 'barcodeData',
    },
    {
      action: 'com.android.scanner.broadcast',
      datakey: 'scandata',
    },
    {
      action: 'com.xcheng.scanner.action.BARCODE_DECODING_BROADCAST',
      datakey: 'EXTRA_BARCODE_DECODING_DATA',
    },
    { action: 'DATA_SCAN', datakey: 'com.hht.emdk.datawedge.data_string' },
    { action: 'android.intent.action.SCANRESULT', datakey: 'value' },
    { action: 'android.intent.ACTION_DECODE_DATA', datakey: 'barcode_string' },
  ];
}
export default new broadcast();
