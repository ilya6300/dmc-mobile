import {useEffect} from 'react';
import {BroadcastReceiver} from 'react-native-broadcast-receiver';
import state from '../service/state/state';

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
    // const gs = //;
    // const datamatrix = gs.test(value);
    // if (!datamatrix) {
    //   return;
    // }
    try {
      let dm_id;
      let dm_id_fnc1;
      state.setParameters('dm', value);
      console.log(value, dm_id_fnc1, 'dm_id_fnc1');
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
        console.log('props.aggregat_check_print', props.aggregat_check_print);
        dm_id = dm_id_fnc1.replace(/(93.*)|(91.*)|(92.*)/g, '');
      } else {
        dm_id = dm_id_fnc1;
      }
      const liderZeros = String(dm_id.match(/^00/));
      console.log('liderZeros', liderZeros);
      if (dm_id.length === 20 && liderZeros !== null) {
        dm_id = dm_id.replace(/^00/, '');
      }
      console.log('dm_id', dm_id);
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
