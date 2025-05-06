import {View, Text, Pressable, StyleSheet} from 'react-native';
import React, {useLayoutEffect, useState} from 'react';
import {observer} from 'mobx-react-lite';
import {tasksGreen, whiteBack} from '../../style/var_style';
import state from '../service/state/state';
import apiRequest from '../service/api/api.request';

export const ItemSet = observer(props => {
  const [set, setSet] = useState(null);
  const getSet = async () => {
    const res = await apiRequest.getSetCount(props.t.product.gtin);
    if (res) {
      setSet(res);
    }
  };
  useLayoutEffect(() => {
    getSet();
  }, []);

  const RenderSet = () => {
    if (set !== null)
      return (
        <View>
          {set.map(s => (
            <View style={styles.setContainer}>
              <Text style={styles.taskItemText}>{s.name}</Text>
              <View style={styles.setGtinAmount}>
                <Text style={styles.taskItemText}>gtin: {s.gtin}</Text>
                <Text style={styles.taskItemText}>кол-во: {s.amount}</Text>
              </View>
            </View>
          ))}
        </View>
      );
  };

  if (props.t.product.type === 'BUNDLE') {
    return (
      <Pressable
        style={styles.taskItemContainer}
        onPress={() => props.assemblySet(props.t)}>
        <View style={styles.taskItemHeader}>
          <Text style={styles.taskItemText}>#{props.t.taskid}</Text>
          <Text style={styles.taskItemTextStatus}>
            {props.t.status === 60
              ? 'Готово к ручной сборке агрегатов'
              : 'Идёт процесс сборки агрегатов'}
          </Text>
        </View>
        <View style={styles.taskItemBody}>
          <View style={styles.taskItemBodyProduction}>
            <Text style={styles.taskItemTextProduction}>
              {props.t.product.name}
            </Text>
          </View>
          <View>
            <Text style={styles.taskItemText}>Состав набора:</Text>
            {set !== null ? <RenderSet /> : <Text>Наборы не найдены</Text>}
          </View>
        </View>
      </Pressable>
    );
  }
});

const styles = StyleSheet.create({
  taskItemContainer: {
    marginBottom: 8,
    backgroundColor: tasksGreen,
    paddingLeft: 8,
    paddingRight: 8,
    paddingBottom: 12,
    paddingTop: 12,
    gap: 3,
    borderRadius: 15,
    width: state.wDisplay * 0.9,
  },
  taskItemHeader: {
    backgroundColor: whiteBack,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  taskItemBody: {
    backgroundColor: whiteBack,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    padding: 10,
  },
  taskItemBodyProduction: {
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 5,
  },
  taskItemText: {
    color: 'black',
  },
  taskItemTextStatus: {
    color: 'black',
    fontSize: 11.5,
  },
  taskItemTextProduction: {
    color: 'black',
    fontSize: 16,
  },
  setContainer: {
    marginTop: 5,
  },
  setGtinAmount: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
