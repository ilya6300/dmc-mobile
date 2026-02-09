import { View, Button } from 'react-native';
import React, { useState } from 'react';
import { MyText } from './MyText';
import state from '../service/state/state';
import { DeviceInfoComponent } from '../device/DeviceInfo';
import PublicCss from '../../style/PublicCss';
import { GrayInfo } from './GrayInfo';
import { observer } from 'mobx-react-lite';
import async_state from '../service/state/async_state';
import { BtnStyle } from './buttons/BtnStyle';

export const ModalRetryFunction = observer(() => {
  const [closed, setClosed] = useState(false);

  const closedFunc = () => {
    state.setParamrtersRetry('modal', false);
    state.setParamrtersRetry('function', null);
    state.setParamrtersRetry('messages', '');
    state.setScanAllowed(true);
    setClosed(false);
  };

  if (closed) {
    return (
      <View style={PublicCss.styles.modalContainerTop}>
        <GrayInfo text="Требуется подтверждение" />
        <GrayInfo text="Вы уверены что хотите закрыть данное окно? Операция не будет выполнена. Данные на сервере не изменятся" />

        <View style={PublicCss.styles.btnContainer}>
          {/* <Button title="     Отменить     " onPress={closedFunc} /> */}
          <BtnStyle
            title="Отменить"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={closedFunc}
          />
          {/* <Button title="Продолжить" onPress={() => setClosed(false)} /> */}
          <BtnStyle
            title="Продолжить"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={() => setClosed(false)}
          />
        </View>
      </View>
    );
  }
  if (!closed) {
    return (
      <View
        style={[
          PublicCss.styles.modalContainerTop,
          { backgroundColor: async_state.black_theme ? 'black' : 'white' },
        ]}
      >
        {state.retry.messages.map(m => (
          <MyText key={m}>{m}</MyText>
        ))}

        <View style={PublicCss.styles.btnContainer}>
          {/* <Button
            title="Отменить"
            onPress={() => state.setParamrtersRetry('modal', false)}
          /> */}
          <BtnStyle
            title="Отменить"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={() => state.setParamrtersRetry('modal', false)}
          />
          <BtnStyle
            title="Повторить"
            style={{ width: state.wDisplay * 0.4 }}
            onPress={() => state.retry.function()}
          />
          {/* <Button title="Повторить" onPress={() => state.retry.function()} /> */}
        </View>
      </View>
    );
  }
});
