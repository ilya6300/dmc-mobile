import {View, Text, StyleSheet, Switch, Pressable} from 'react-native';
import React, {useState} from 'react';
import async_state from '../service/state/async_state';
import {MyText} from '../UI/MyText';
import {tasksGreen} from '../../style/var_style';
import {observer} from 'mobx-react-lite';

export const ModeAgregationComponent = observer(({swiftModeAggr}) => {
  return (
    <View style={styles.containerComponent}>
      <MyText>
        Изменение
        {async_state.mode_scan_unit
          ? ' отсканированных'
          : ' не отсканированных'}
      </MyText>
      <Pressable
        style={[
          styles.mySwiftContainer,
          {
            justifyContent: async_state.mode_scan_unit
              ? 'flex-end'
              : 'flex-start',
          },
        ]}
        onPress={swiftModeAggr}>
        <View style={styles.mySwift}>
          <Text style={styles.mySwiftText}>
            {async_state.mode_scan_unit ? 'От' : 'Нет'}
          </Text>
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  containerComponent: {
    zIndex: 2,
    width: '100%',
    height: 30,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  mySwiftContainer: {
    height: 23,
    width: 44,
    borderRadius: 4,
    borderColor: tasksGreen,
    backgroundColor: '#28ad0d30',
    borderWidth: 1,
    borderStyle: 'solid',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 1,
    paddingRight: 1.5,
  },
  mySwift: {
    height: 19,
    width: 21,
    backgroundColor: tasksGreen,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mySwiftText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
