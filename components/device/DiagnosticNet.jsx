import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import React, { useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import async_state from '../service/state/async_state';
import PublicCss from '../../style/PublicCss';
import { MyText } from '../UI/MyText';
import { PortDiagnostik } from './PortDiagnostik';
import { error, mastBlue, tasksGreen } from '../../style/var_style';
import { observer } from 'mobx-react-lite';
import { useICMP } from 'ping-react-native';
import state_diagostik from '../service/state/state_diagostik';
import state from '../service/state/state';

export const DiagnosticNet = observer(() => {
  const [ip, setIp] = useState('');
  const [btnActive, setBtnActive] = useState(true);
  const refScrollList = useRef(null);
  const [listPing, setListPing] = useState([]);
  const [count, setCount] = useState(0);

  const [packetSizeList, setPacketSizeList] = useState([
    { size: 32, active: true, background: '#2196F3' },
    { size: 64, active: false, background: 'rgb(33 150 243 / 0%)' },
    { size: 128, active: false, background: 'rgb(33 150 243 / 0%)' },
    { size: 256, active: false, background: 'rgb(33 150 243 / 0%)' },
    { size: 512, active: false, background: 'rgb(33 150 243 / 0%)' },
    { size: 1024, active: false, background: 'rgb(33 150 243 / 0%)' },
  ]);
  const [packetSize, setPacketSize] = useState(32);
  const [timeoutDisable, setTimeoutDisable] = useState(true);

  const { isRunning, result, start, stop } = useICMP({
    host: async_state.server,
    packetSize: packetSize,
    timeout: 1000,
    interval: 1000,
    count: 20,
  });

  useEffect(() => {
    setTimeout(() => {
      setTimeoutDisable(true);
    }, 3000);
  }, [timeoutDisable === false]);

  useEffect(() => {
    if (result) {
      setListPing([
        ...listPing,
        {
          id: count,
          ms: result.rtt,
          ttl: result.ttl,
          status: result.status,
        },
      ]);
      setCount(count + 1);
      if (count >= 19) {
        setBtnActive(true);
        setCount(0);
      } else {
        setBtnActive(false);
      }
      refScrollList.current.scrollToEnd({ animated: true });
    }
  }, [result]);

  const httpPing = async () => {
    setTimeoutDisable(false);
    if (isRunning) {
      stop();
      setCount(0);
      setBtnActive(!btnActive);
    } else {
      start();
      setBtnActive(!btnActive);
    }
  };

  const startDiagnostic = async () => {
    await state_diagostik.portPing();
    await httpPing();
  };

  useEffect(() => {
    NetInfo.addEventListener(state => {
      setIp(state.details?.ipAddress);
    });
  }, []);

  const changePacketSize = size => {
    setPacketSize(size);
    setPacketSizeList(prevList =>
      prevList.map(item => ({
        ...item,
        active: item.size === size,
      })),
    );
  };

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
    sizeBtn: {
      paddingLeft: 3,
      paddingRight: 3,
      paddingTop: 5,
      paddingBottom: 5,
      minWidth: 40,
      display: 'flex',
      alignItems: 'center',
      borderRadius: 4,
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: '#2196F3',
    },
    sizeBtnText: {
      fontWeight: 500,
    },
    pingContainer: {
      width: '100%',
      display: 'flex',
      flexDirection: 'row',
      gap: 20,
      paddingLeft: '5%',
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
      <PortDiagnostik />
      <View style={PublicCss.styles.btnContainer_sb}>
        {packetSizeList.map(b => (
          <TouchableOpacity
            key={b.size}
            onPress={() => changePacketSize(b.size)}
            style={[
              styles.sizeBtn,
              {
                backgroundColor: b.active ? '#2196F3' : 'transparent',
              },
            ]}
          >
            <Text
              style={[
                styles.sizeBtnText,
                { color: b.active ? 'white' : '#2196F3' },
              ]}
            >
              {b.size}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Pressable
        onPress={
          timeoutDisable
            ? startDiagnostic
            : () =>
                state.visibleMessageServer(
                  true,
                  'Подождите... Задержка между нажатием 3 секунды',
                )
        }
      >
        <Text style={styles.btnCheckPing}>
          {btnActive ? 'Проверка сети' : 'Остановить проверку'}
        </Text>
      </Pressable>
      <ScrollView ref={refScrollList} style={PublicCss.styles.listContainer}>
        {listPing.map((p, index) =>
          p.status === 2 ? (
            <View key={index} style={styles.pingContainer}>
              <Text
                style={{
                  color:
                    p.ms < 50
                      ? tasksGreen
                      : p.ms >= 50 && p.ms < 200
                      ? 'orange'
                      : error,
                  width: 100,
                }}
              >
                ping = {p.ms >= 1 ? Math.round(p.ms) : `<${Math.round(p.ms)}`}
                ms,
              </Text>
              <Text
                style={{
                  color:
                    p.ms < 50
                      ? tasksGreen
                      : p.ms >= 50 && p.ms < 200
                      ? 'orange'
                      : error,
                }}
              >
                ttl = {p.ttl}
              </Text>
            </View>
          ) : (
            <View key={index}>
              <Text style={{ color: error }}>Таймут соединения</Text>
            </View>
          ),
        )}
      </ScrollView>
    </View>
  );
});
