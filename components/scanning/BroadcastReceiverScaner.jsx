import { useEffect } from 'react';
// import {BroadcastReceiver} from 'react-native-broadcast-receiver';
import { BroadcastReceiver } from '../modules/react-native-broadcast-receiver/src/index';

import state from '../service/state/state';
import state_broadcast from '../service/state/state_broadcast';
import state_scan_code from '../service/state/state_scan_code';
import { AutoScan } from '../test/componentsTest/AutoScan';

export const BroadcastReceiverScaner = props => {
  BroadcastReceiver.setIntentActionConfig(state_broadcast.broadcast_data);

  const onScan = value => {
    try {
      props.scanFunc(state_scan_code.scaningCode(value));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const sub = BroadcastReceiver.addEventListner(d => onScan(d.data));
    return () => sub.remove();
  }, []);
  //  Добавляет кнопку которая перехватывает сканирование и берёт коды из массива state.debug
  return <AutoScan onScan={onScan}/>;
};
