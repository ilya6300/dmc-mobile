import { View, StyleSheet } from 'react-native';
import React, { useEffect } from 'react';
import async_state from '../service/state/async_state';
import { ListPrinters } from './ListPrinters';
import { SwiftSettingComponent } from '../setting/SwiftSettingComponent';
import { observer } from 'mobx-react-lite';

export const ModeAggregatePrinter = observer(props => {
  useEffect(() => {}, [async_state.printer_free]);

  return (
    <View style={styles.freePrinterInfoContainer}>
      <SwiftSettingComponent
        style={styles.freePrinterContainer}
        styleText={styles.freePrinterText}
        name="Свободный принтер"
        async_name="printer_free"
      />
      {async_state.printer_free ? (
        <ListPrinters height={props.height} />
      ) : (
        <></>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  freePrinterInfoContainer: {
    width: '100%',
    justifyContent: 'space-between',
  },
  freePrinterContainer: {
    height: 'fit-content',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    marginTop: 10,
    marginBottom: 8,
  },
  freePrinterText: {
    fontSize: 14,
  },
});
