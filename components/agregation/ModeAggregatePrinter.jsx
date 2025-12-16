import { View, StyleSheet, Button } from 'react-native';
import React, { useState } from 'react';
import async_state from '../service/state/async_state';
import { ListTemplatesFree } from './ListTemplatesFree';
import { ListPrinters } from './ListPrinters';
import { SwiftSettingComponent } from '../setting/SwiftSettingComponent';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import state from '../service/state/state';

export const ModeAggregatePrinter = observer(props => {
  const [visibleSetting, setVisibleSetting] = useState(false);
  const [nameBtnVisibleSetting, setNameBtnVisibleSetting] = useState(
    'Показать настройки печати',
  );

  const changeVisibleSetting = () => {
    if (!visibleSetting) {
      setNameBtnVisibleSetting('  Скрыть настройки печати ');
      setVisibleSetting(true);
    } else {
      setNameBtnVisibleSetting('Показать настройки печати');
      setVisibleSetting(false);
    }
  };

  return (
    <View style={styles.freePrinterInfoContainer}>
      <View style={styles.w100}>
        <Button title={nameBtnVisibleSetting} onPress={changeVisibleSetting} />
      </View>
      {!visibleSetting ? (
        <></>
      ) : (
        <View style={styles.positionAbs}>
          <SwiftSettingComponent
            style={styles.freePrinterContainer}
            styleText={styles.freePrinterText}
            name="Свободный шаблон"
            async_name="template_free"
          />
          {async_state.template_free ? (
            <ListTemplatesFree height={props.height} />
          ) : (
            <></>
          )}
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
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  freePrinterInfoContainer: {
    width: '100%',
    justifyContent: 'space-between',
    position: 'relative',
  },
  freePrinterContainer: {
    height: 'fit-content',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    marginTop: 3,
    marginBottom: 3,
  },
  freePrinterText: {
    fontSize: 14,
  },
  w100: {
    width: state.wDisplay * 0.96,
    marginTop: 5,
  },
  positionAbs: {
    zIndex: 99,
    backgroundColor: async_state.black_theme ? 'black' : 'white',
    width: state.wDisplay * 0.96,
    height: '100%',
  },
});
