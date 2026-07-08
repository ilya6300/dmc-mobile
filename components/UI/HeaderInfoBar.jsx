import { View, Text, StyleSheet, Pressable } from 'react-native';
import { observer } from 'mobx-react-lite';
import React, { useEffect, useState } from 'react';
import async_state from '../service/state/async_state';
import { blackBack, error, tasksGreen, whiteBack } from '../../style/var_style';
import { MyText } from './MyText';
import { LiveClock } from '../UI/widget/LiveClock';
import state from '../service/state/state';

export const HeaderInfoBar = observer(() => {
  const [listBar, setListBar] = useState(null);

  const changeListBar = i => {
    setListBar(list =>
      list.map(bar => {
        bar.activeInfo = bar.name === i.name ? !bar.activeInfo : bar.activeInfo;
        return bar;
      }),
    );
  };

  useEffect(() => {
    setListBar([
      {
        name: 'aggr_tipografiya',
        nameBar: 'ТА',
        style: tasksGreen,
        active: async_state.aggr_tipografiya,
        activeInfo: false,
        info: 'Включен режим работы с типографскими кодами агрегата',
      },
      {
        name: 'printer_free',
        nameBar: 'СП',
        style: tasksGreen,
        active: async_state.printer_free,
        activeInfo: false,
        info: 'Включен режим работы с принетером не привязанным к линии',
      },
      {
        name: 'template_free',
        nameBar: 'СШ',
        style: tasksGreen,
        active: async_state.template_free,
        activeInfo: false,
        info: 'Включен режим работы с свободным шаблоном, не привязанному к продукции и линии',
      },
      {
        name: 'control_print_aggregation',
        nameBar: 'KA',
        style: tasksGreen,
        active: !async_state.control_print_aggregation,
        activeInfo: false,
        info: 'Выключен режим контроля печати кодов агргегатов',
      },
      {
        name: 'typography_sets',
        nameBar: 'ТН',
        style: tasksGreen,
        active: state.typography_sets,
        activeInfo: false,
        info: 'Включен режим работы с типографскими вложениями в наборах',
      },
    ]);
  }, [
    async_state.aggr_tipografiya,
    async_state.printer_free,
    async_state.template_free,
    async_state.control_print_aggregation,
    state.typography_sets,
  ]);

  if (listBar === null) return;
  return (
    <View style={styles.barConteiner}>
      <View style={styles.barConteinerPressable}>
        {listBar
          .filter(el => el.active)
          .map(bar => (
            <Pressable
              onPressIn={() => changeListBar(bar)}
              onPressOut={() => changeListBar(bar)}
            >
              <Text
                style={[
                  styles.barText,
                  { color: bar.style, borderColor: bar.style },
                ]}
              >
                {bar.nameBar}
              </Text>
            </Pressable>
          ))}
        {listBar
          .filter(i => i.activeInfo)
          .map(bar => (
            <MyText style={[styles.barTextInfo, { borderColor: bar.style }]}>
              {bar.info}
            </MyText>
          ))}
      </View>
      {/* <LiveClock /> */}
    </View>
  );
});

const styles = StyleSheet.create({
  barConteiner: {
    zIndex: 1000,
    position: 'absolute',
    top: 3,
    // width: '100%',
    right: 20,
    gap: 10,
    // paddingRight: 5,
    // justifyContent: 'flex-end',
    flexDirection: 'row',
  },
  barConteinerPressable: {
    position: 'relative',
    zIndex: 1001,
    alignItems: 'center',
    gap: 10,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  barText: {
    fontWeight: '600',
    borderWidth: 1,
    borderStyle: 'solid',
    width: 25,
    textAlign: 'center',
    borderRadius: 3,
  },
  barTextInfo: {
    position: 'absolute',
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 8,
    paddingRight: 8,
    backgroundColor: !async_state.black_theme ? whiteBack : blackBack,
    borderWidth: 1,
    borderStyle: 'solid',
    right: 0,
    top: 35,
    width: '100%',
    width: state.wDisplay * 0.95,
    borderRadius: 3,
  },
});
