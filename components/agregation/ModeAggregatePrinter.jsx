import { View, StyleSheet, Button } from 'react-native';
import React, { useState } from 'react';
import async_state from '../service/state/async_state';
import { ListTemplatesFree } from './ListTemplatesFree';
import { ListPrinters } from './ListPrinters';
import { SwiftSettingComponent } from '../setting/SwiftSettingComponent';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import state from '../service/state/state';
import PublicCss from '../../style/PublicCss';
import { BtnStyle } from '../UI/buttons/BtnStyle';

export const ModeAggregatePrinter = observer(props => {
  // const [visibleSetting, setVisibleSetting] = useState(false);
  const [nameBtnVisibleSetting, setNameBtnVisibleSetting] = useState(
    'Показать настройки печати',
  );

  const changeVisibleSetting = () => {
    if (!state.visibleSetting) {
      setNameBtnVisibleSetting('  Скрыть настройки печати ');
      state.setParameters('visibleSetting', true);
      // setVisibleSetting(true);
    } else {
      if (
        JSON.parse(async_state.printer_reprinting).name === null &&
        async_state.printer_free
      ) {
        state.visibleMessageServer(
          true,
          'Внимание! Вы включили использование свободного принтера, но не выбрали принтер. В связи с этим, настройки свободного принтера отключена',
        );
        async_state.getStoreData('printer_free', false);
      }

      if (
        JSON.parse(async_state.template_reprinting).name === null &&
        async_state.template_free
      ) {
        state.visibleMessageServer(
          true,
          'Внимание! Вы включили использование свободного шаблона, но не выбрали сам шаблон. В связи с этим, настройки свободного шаблона отключены',
        );
        async_state.getStoreData('template_free', false);
      }
      setNameBtnVisibleSetting('Показать настройки печати');
      state.setParameters('visibleSetting', false);
    }
  };

  return (
    <View style={styles.freePrinterInfoContainer}>
      <View style={styles.w100}>
        <BtnStyle title={nameBtnVisibleSetting} onPress={changeVisibleSetting} />
      </View>
      {!state.visibleSetting ? null : (
        <View style={styles.positionAbs}>
          <SwiftSettingComponent
            style={styles.freePrinterContainer}
            styleText={styles.freePrinterText}
            name="Свободный шаблон"
            async_name="template_free"
          />
          {async_state.template_free   ? (
            <ListTemplatesFree height={props.height} />
          ) : null}
          <SwiftSettingComponent
            style={styles.freePrinterContainer}
            styleText={styles.freePrinterText}
            name="Свободный принтер"
            async_name="printer_free"
          />
          {async_state.printer_free   ? (
            <ListPrinters height={props.height} />
          ) : null}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  freePrinterInfoContainer: {
    width: '100%',
    justifyContent: 'space-between',
    // position: 'absolute',
    // bottom: 0,
    // left: 0,
    // right: 0,
    // height: state.hDisplay * 0.85,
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
    // width: state.wDisplay * 0.96,
    marginTop: 3,
  },
  positionAbs: {
    zIndex: 99,
    backgroundColor: async_state.black_theme ? 'black' : 'white',
    width: state.wDisplay * 0.96,
    height: state.hDisplay * 0.78,
  },
});
