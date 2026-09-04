import { useEffect, useRef } from 'react';
// import {BroadcastReceiver} from 'react-native-broadcast-receiver';
import { BroadcastReceiver } from '../modules/react-native-broadcast-receiver/src/index';

import state_broadcast from '../service/state/state_broadcast';
import state_scan_code from '../service/state/state_scan_code';
import { AutoScan } from '../test/componentsTest/AutoScan';
import { createScanDeduper } from './scanDedup';

export { DEDUPE_WINDOW_MS, createScanDeduper } from './scanDedup';

const shouldIgnoreDuplicateScan = createScanDeduper();

const deliverScan = (scanFuncRef, rawData) => {
  const parsed = state_scan_code.scaningCode(rawData);
  if (shouldIgnoreDuplicateScan(parsed)) {
    return;
  }
  scanFuncRef.current(parsed);
};

export const BroadcastReceiverScaner = props => {
  BroadcastReceiver.setIntentActionConfig(state_broadcast.broadcast_data);

  const scanFuncRef = useRef(props.scanFunc);
  scanFuncRef.current = props.scanFunc;

  useEffect(() => {
    const sub = BroadcastReceiver.addEventListner(d => {
      try {
        deliverScan(scanFuncRef, d.data);
      } catch (e) {
        console.error(e);
      }
    });
    return () => sub.remove();
  }, []);

  return (
    <AutoScan
      onScan={value => {
        try {
          deliverScan(scanFuncRef, value);
        } catch (e) {
          console.error(e);
        }
      }}
    />
  );
};
