import { useEffect, useRef } from 'react';
// import {BroadcastReceiver} from 'react-native-broadcast-receiver';
import { BroadcastReceiver } from '../modules/react-native-broadcast-receiver/src/index';

import state from '../service/state/state';
import state_broadcast from '../service/state/state_broadcast';
import state_scan_code from '../service/state/state_scan_code';
import { AutoScan } from '../test/componentsTest/AutoScan';

export const BroadcastReceiverScaner = props => {
  BroadcastReceiver.setIntentActionConfig(state_broadcast.broadcast_data);

  const scanFuncRef = useRef(props.scanFunc);
  scanFuncRef.current = props.scanFunc;

  useEffect(() => {
    const sub = BroadcastReceiver.addEventListner(d => {
      try {
        scanFuncRef.current(state_scan_code.scaningCode(d.data));
      } catch (e) {
        console.error(e);
      }
    });
    return () => sub.remove();
  }, []);
  //  Добавляет кнопку которая перехватывает сканирование и берёт коды из массива state.debug
  // return <AutoScan onScan={value => scanFuncRef.current(state_scan_code.scaningCode(value))} />;
  // if (__DEV__) {
  //   const { AutoScan } = require('../test/componentsTest/AutoScan');
  //   return (
  //     <AutoScan
  //       onScan={value =>
  //         scanFuncRef.current(state_scan_code.scaningCode(value))
  //       }
  //     />
  //   );
  // }
  return null;
};
