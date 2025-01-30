import {View, Text, StyleSheet} from 'react-native';
import React from 'react';
import {tasksGreen} from '../../style/var_style';
import async_state from '../service/state/async_state';
import {ListPrinters} from './ListPrinters';
import state from '../service/state/state';
import {SwiftSettingComponent} from '../setting/SwiftSettingComponent';
import {observer} from 'mobx-react-lite';

export const ModeAggregatePrinter = observer(props => {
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
    // marginBottom: 15,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    // width: 'auto',
    marginTop: 10,
    marginBottom: 8,
  },
  freePrinterText: {
    fontSize: 14,
    // width: 'auto',
  },
});
