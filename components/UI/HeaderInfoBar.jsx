import {
  View,
  Text,
  StyleSheet,
  PanResponder,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import async_state from '../service/state/async_state';
import { tasksGreen, whiteBack } from '../../style/var_style';
import { MyText } from './MyText';
import state from '../service/state/state';
import { ModalUI_v1 } from './modal/ModalUI_v1';

const SWIPE_UP_THRESHOLD = 28;

export const HeaderInfoBar = observer(() => {
  const [modalVisible, setModalVisible] = useState(false);

  const styles = StyleSheet.create({
    barConteiner: {
      flexDirection: 'row',
      borderRadius: 4,
    },
    barConteinerPressable: {
      alignItems: 'center',
      gap: 3,
      flexDirection: 'row',
      justifyContent: 'center',
    },
    barText: {
      fontWeight: '600',
      borderWidth: 1,
      borderStyle: 'solid',
      width: 23,
      textAlign: 'center',
      borderRadius: 3,
      fontSize:12,
    },
    modalTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 12,
      color: whiteBack,
    },
    modalItem: {
      marginBottom: 10,
    },
    modalItemLabel: {
      fontWeight: '700',
      fontSize: 14,
      color: tasksGreen,
      marginBottom: 4,
    },
    modalItemInfo: {
      fontSize: 13,
      color: whiteBack,
    },
  });

  const [listBar, setListBar] = useState(null);

  const activeBars = useMemo(
    () => (listBar ? listBar.filter(el => el.active) : []),
    [listBar],
  );

  const activeCountRef = useRef(0);
  activeCountRef.current = activeBars.length;

  const openModalRef = useRef(() => {});
  openModalRef.current = () => {
    if (activeCountRef.current > 0) {
      setModalVisible(true);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        if (activeCountRef.current === 0) {
          return false;
        }
        const { dy, dx } = gestureState;
        return dy < -18 && Math.abs(dy) > Math.abs(dx);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy < -SWIPE_UP_THRESHOLD) {
          openModalRef.current();
        }
      },
    }),
  ).current;

  useEffect(() => {
    setListBar([
      {
        name: 'aggr_tipografiya',
        nameBar: 'ТА',
        style: tasksGreen,
        active: async_state.aggr_tipografiya,
        info: 'Включен режим работы с типографскими кодами агрегата',
      },
      {
        name: 'printer_free',
        nameBar: 'СП',
        style: tasksGreen,
        active: async_state.printer_free,
        info: 'Включен режим работы с принетером не привязанным к линии',
      },
      {
        name: 'template_free',
        nameBar: 'СШ',
        style: tasksGreen,
        active: async_state.template_free,
        info: 'Включен режим работы с свободным шаблоном, не привязанному к продукции и линии',
      },
      {
        name: 'control_print_aggregation',
        nameBar: 'KA',
        style: tasksGreen,
        active: !async_state.control_print_aggregation,
        info: 'Выключен режим контроля печати кодов агргегатов',
      },
      {
        name: 'control_print_sets',
        nameBar: 'KН',
        style: tasksGreen,
        active: !async_state.control_print_sets,
        info: 'Выключен режим контроля печати кодов наборов',
      },
      {
        name: 'typography_sets',
        nameBar: 'ТН',
        style: tasksGreen,
        active: state.typography_sets,
        info: 'Включен режим работы с типографскими вложениями в наборах',
      },
    ]);
  }, [
    async_state.aggr_tipografiya,
    async_state.printer_free,
    async_state.template_free,
    async_state.control_print_aggregation,
    async_state.control_print_sets,
    state.typography_sets,
  ]);

  if (listBar === null) return;
  return (
    <>
      <View style={styles.barConteiner} {...panResponder.panHandlers}>
        <View style={styles.barConteinerPressable}>
          {activeBars.map(bar => (
            <Text
              key={bar.name}
              style={[
                styles.barText,
                { color: bar.style, borderColor: bar.style },
              ]}
            >
              {bar.nameBar}
            </Text>
          ))}
        </View>
      </View>
      <ModalUI_v1 flag={modalVisible} setFlag={setModalVisible}>
        <MyText style={styles.modalTitle}>Активные режимы</MyText>
        {activeBars.map(bar => (
          <View key={bar.name} style={styles.modalItem}>
            <Text style={styles.modalItemLabel}>{bar.nameBar}</Text>
            <MyText style={styles.modalItemInfo}>{bar.info}</MyText>
          </View>
        ))}
      </ModalUI_v1>
    </>
  );
});
