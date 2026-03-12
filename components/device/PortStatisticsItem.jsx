import { View, Text, StyleSheet, Pressable } from 'react-native';
import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { error, mastYellow, tasksGreen } from '../../style/var_style';
import state from '../service/state/state';
import state_diagostik from '../service/state/state_diagostik';

export const PortStatisticsItem = observer(({ port, setMessage }) => {
  const [graph, setGraph] = useState(null);

  useEffect(() => {
    renderGraph();
  }, []);

  const renderGraph = () => {
    if (
      !port.list_ping ||
      port.list_ping === null ||
      port?.list_ping.length === 0
    )
      return;

    const maxHeigth = port.list_ping.reduce(
      (max, item) => Math.max(max, item.ping),
      0,
    );
    console.log('!port.list_ping', port.list_ping);
    const listBar = port.list_ping.map(bar => {
      if (bar.ping) {
        return {
          ping:
            String(bar.ping).length > 3
              ? `${String(bar.ping).replace(/.{3}$/, '')}k`
              : String(bar.ping),
          percent: Math.trunc((100 / Number(maxHeigth)) * Number(bar.ping)),
          color:
            Number(bar.ping) < 150
              ? tasksGreen
              : Number(bar.ping) > 151 && Number(bar.ping) < 300
              ? mastYellow
              : error,
          message: bar.message,
        };
      } else {
        return {
          ping: 'Нет',
          percent: '100',
          color: error,
          message: 'Ошибка подключения',
        };
      }
    });
    setGraph(listBar);
  };

  return (
    <View styles={styles.containerItem}>
      <Text style={styles.text}>Порт: {port.port}</Text>

      <Text style={styles.text}>
        Последний запрос:{' '}
        <Text
          style={{ color: port.last_ping !== undefined ? tasksGreen : error }}
        >
          {' '}
          {port.last_ping !== undefined
            ? port.last_ping !== ''
              ? `${port.last_ping} мс`
              : 'Нет запросов'
            : 'Ошибка подключения'}
        </Text>
      </Text>

      <Text style={styles.text}>Последние 10 запросов в мс</Text>
      {graph !== null && port.list_ping.length !== 0 ? (
        <View style={styles.containerGraph}>
          {graph.map(p => (
            <Pressable
              style={[
                styles.barGraph,
                { width: state.wDisplay / graph.length - (15 - graph.length) },
              ]}
              onPress={() => setMessage(p.message)}
            >
              <View
                style={{ backgroundColor: p.color, height: `${p.percent}%` }}
              ></View>
              <Text style={{ color: p.color }}>{p.ping}</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <></>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  containerItem: {
    // height: state.hDisplay * 0.2,
  },
  text: {
    color: 'white',
  },
  containerGraph: {
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    flexDirection: 'row',
    gap: 2,
    height: state.hDisplay * 0.14,
    alignItems: 'flex-end',
  },
  barGraph: {
    flexDirection: 'column',
    gap: 3,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    justifyContent: 'flex-end',
    height: state.hDisplay * 0.1,
    borderRadius: 10,
  },
  cellColor: {
    // flexDirection: 'column',
    // gap: 3,
  },
});
