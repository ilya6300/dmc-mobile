import {
  View,
  Text,
  Button,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import NetInfo from '@react-native-community/netinfo';
import async_state from '../service/state/async_state';
import PublicCss from '../../style/PublicCss';
import {MyText} from '../UI/MyText';
import apiRequest from '../service/api/api.request';
import {error, mastBlue} from '../../style/var_style';
import state_debug from '../service/state/state_debug';
import {observer} from 'mobx-react-lite';
import axios from 'axios';

export const DiagnosticNet = observer(() => {
  const [ip, setIp] = useState('');
  const [btnActive, setBtnActive] = useState(true);
  const refScrollList = useRef(null);

  const httpPing = async () => {
    if (!btnActive) return;
    let intervalPingID = null;
    let countPing = 0;
    intervalPingID = setInterval(async () => {
      const start = Date.now();
      try {
        console.log(`http://${async_state.server}:${async_state.port}`);
        const res = await apiRequest.testServerPing();
        // const res = await axios(
        //   `http://${async_state.server}:${async_state.port}`,
        // );

        if (res) {
          console.log('res', res);
          const end = Date.now();
          state_debug.pushArray('list_ping', `${end - start} ms`);
        }
      } catch (e) {
        state_debug.pushArray('list_ping', 'Сервер недоступен');
        console.error(e);
      } finally {
        if (countPing < 20) {
          countPing++;
        } else {
          setBtnActive(true);
          clearInterval(intervalPingID);
        }
        refScrollList.current.scrollToEnd({animated: true});
      }
    }, 500);
  };

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIp(state.details?.ipAddress);
    });
    // httpPing();
  }, []);

  const styles = StyleSheet.create({
    textError: {
      color: error,
      fontSize: 16,
    },
    textSucceess: {
      fontSize: 16,
    },
    btnCheckPing: {
      width: '100%',
      backgroundColor: btnActive ? mastBlue : 'grey',
      textAlign: 'center',
      padding: 8,
      borderRadius: 4,
      color: 'white',
      fontSize: 18,
    },
  });

  return (
    <View style={PublicCss.styles.containerAgregationTop}>
      <View style={PublicCss.styles.btnContainer_sb}>
        <MyText>ip-адрес БД:</MyText>
        <MyText>{async_state.server} </MyText>
      </View>
      <View style={PublicCss.styles.btnContainer_sb}>
        <MyText>ip-адрес ТСД:</MyText>
        <MyText>{ip} </MyText>
      </View>
      <Pressable
        onPressOut={btnActive ? () => setBtnActive(false) : null}
        onPressIn={httpPing}>
        <Text style={styles.btnCheckPing}>
          {btnActive ? 'Проверка сети' : 'Идёт проверка'}
        </Text>
      </Pressable>
      <ScrollView ref={refScrollList} style={PublicCss.styles.listContainer}>
        {state_debug.list_ping.map(p =>
          p !== 'Сервер недоступен' ? (
            <MyText style={styles.textSucceess}>{p}</MyText>
          ) : (
            <Text style={styles.textError}>{p}</Text>
          ),
        )}
      </ScrollView>
    </View>
  );
});
