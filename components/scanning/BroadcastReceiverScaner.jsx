import {useEffect} from 'react';
import {BroadcastReceiver} from 'react-native-broadcast-receiver';

export const BroadcastReceiverScaner = props => {
  BroadcastReceiver.setIntentActionConfig([
    {
      action: 'com.xcheng.scanner.action.BARCODE_DECODING_BROADCAST',
      datakey: 'EXTRA_BARCODE_DECODING_DATA',
    },
    {action: 'DATA_SCAN', datakey: 'com.hht.emdk.datawedge.data_string'},
    {action: 'android.intent.action.SCANRESULT', datakey: 'value'},
    {action: 'android.intent.ACTION_DECODE_DATA', datakey: 'barcode_string'},
  ]);

  const onScan = value => {
    try {
      let dm_id;
      let dm_id_fnc1;
      const fnc1 = String(value).match(/^./);
      if (
        String(fnc1).charCodeAt(0) === 29 ||
        String(fnc1).charCodeAt(0) === 232
      ) {
        dm_id_fnc1 = String(value).replace(/^./, '');
      } else {
        dm_id_fnc1 = String(value);
      }
      dm_id = dm_id_fnc1.replace(/93.*/g, '');
      props.scanFunc(dm_id);
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    const sub = BroadcastReceiver.addEventListner(d => onScan(d.data));
    return () => sub.remove();
  }, []);
};
