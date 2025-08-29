import {useEffect} from 'react';
import {BroadcastReceiver} from 'react-native-broadcast-receiver';
import state from '../service/state/state';
import state_broadcast from '../service/state/state_broadcast';
import state_scan_code from '../service/state/state_scan_code';

export const BroadcastReceiverScaner = props => {
  BroadcastReceiver.setIntentActionConfig(state_broadcast.broadcast_data);

  const onScan = value => {
    try {
      console.log(value);
      // let dm_id;
      // let dm_id_fnc1;
      // const tail = String(value.match(/.*/));
      // state.setParameters('dm', value);
      // const fnc1 = String(value).match(/^./);
      // if (
      //   String(fnc1).charCodeAt(0) === 29 ||
      //   String(fnc1).charCodeAt(0) === 232
      // ) {
      //   dm_id_fnc1 = String(value).replace(/^./, '');
      // } else {
      //   dm_id_fnc1 = String(value);
      // }
      // if (!props.aggregat_check_print) {
      //   dm_id = dm_id_fnc1.replace(/(93.*)|(91.*)|(92.*)/g, '');
      // } else {
      //   dm_id = dm_id_fnc1;
      // }
      // const liderZeros = String(dm_id.match(/^00/));
      // if (dm_id.length === 20 && liderZeros !== null) {
      //   dm_id = dm_id.replace(/^00/, '');
      // }
      // props.scanFunc({dm: dm_id, tail: tail, all_dm: value});
      props.scanFunc(state_scan_code.scaningCode(value));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const sub = BroadcastReceiver.addEventListner(d => onScan(d.data));
    return () => sub.remove();
  }, []);
};