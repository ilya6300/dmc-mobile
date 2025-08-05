import {useEffect} from 'react';
import {BroadcastReceiver} from 'react-native-broadcast-receiver';
import state from '../service/state/state';

export const BroadcastReceiverScaner = props => {
  BroadcastReceiver.setIntentActionConfig([
    {
      action: 'com.android.scanner.broadcast',
      datakey: 'scandata',
    },
    {
      action: 'com.xcheng.scanner.action.BARCODE_DECODING_BROADCAST',
      datakey: 'EXTRA_BARCODE_DECODING_DATA',
    },
    {action: 'DATA_SCAN', datakey: 'com.hht.emdk.datawedge.data_string'},
    {action: 'android.intent.action.SCANRESULT', datakey: 'value'},
    {action: 'android.intent.ACTION_DECODE_DATA', datakey: 'barcode_string'},
  ]);

  const onScan = value => {
    console.log(value, value.charCodeAt() === 232);
    try {
      let dm_id;
      let dm_id_fnc1;
      const tail = String(value.match(/.*/));
      console.log(tail);
      state.setParameters('dm', value);
      const fnc1 = String(value).match(/^./);
      if (
        String(fnc1).charCodeAt(0) === 29 ||
        String(fnc1).charCodeAt(0) === 232
      ) {
        dm_id_fnc1 = String(value).replace(/^./, '');
      } else {
        dm_id_fnc1 = String(value);
      }
      if (!props.aggregat_check_print) {
        dm_id = dm_id_fnc1.replace(/(93.*)|(91.*)|(92.*)/g, '');
      } else {
        dm_id = dm_id_fnc1;
      }
      const liderZeros = String(dm_id.match(/^00/));
      if (dm_id.length === 20 && liderZeros !== null) {
        dm_id = dm_id.replace(/^00/, '');
      }
      console.log({dm: dm_id, tail: tail, all_dm: value});
      props.scanFunc({dm: dm_id, tail: tail, all_dm: value});
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const sub = BroadcastReceiver.addEventListner(d => onScan(d.data));
    return () => sub.remove();
  }, []);
};
