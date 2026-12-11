import {
  Text,
  StyleSheet,
  Animated,
  PanResponder,
  View,
  TouchableOpacity,
} from 'react-native';
import React from 'react';
import { observer } from 'mobx-react-lite';
import { error } from '../../style/var_style';
import async_state from '../service/state/async_state';
import state_aggregation from '../service/state/state_aggregation';
import state_sets from '../service/state/state_sets';
import state_structure_dm from '../service/state/state_structure_dm';

export const ItemCheckDm = observer(props => {
  const transleteX = new Animated.Value(0);
  const dm = props.agrdm.dm;
  const serial = state_structure_dm.parseDmStructure(dm).serial;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      if (
        (gestureState.dx < 0 && state_aggregation.type_aggretion === 'new') ||
        (gestureState.dx < 0 && state_sets.type_sets === 'new')
      ) {
        transleteX.setValue(gestureState.dx);
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      if (
        (gestureState.dx < -50 && state_aggregation.type_aggretion === 'new') ||
        (gestureState.dx < -50 && state_sets.type_sets === 'new')
      ) {
        Animated.spring(transleteX, {
          toValue: -100,
          useNativeDriver: true,
        }).start();
      } else {
        Animated.spring(transleteX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    },
  });
  return (
    <View style={styles.itemContainer}>
      <Animated.View
        style={{
          flex: 1,
          transform: [{ translateX: transleteX }],
          width: '100%',
        }}
      >
        <View
          {...panResponder.panHandlers}
          style={[
            styles.containerItemRow,
            (!props.agrdm.check &&
              !props.agrdm.new &&
              !async_state.mode_scan_unit &&
              state_sets.type_sets !== 'patch' &&
              state_aggregation.type_aggretion !== 'speed') ||
            // Проверка агрегата ещё не отсканированные отсканированные
            (state_aggregation.type_aggretion === 'check' &&
              !props.agrdm.check) ||
            //
            (!props.agrdm.check && state_sets.type_sets === 'check')
              ? styles.containerItemAgrDm
              : // Проверка агрегата отсканированные
              (state_aggregation.type_aggretion === 'check' &&
                  props.agrdm.check) ||
                //
                // Сбор агрегата отсканированно
                (props.agrdm.check &&
                  state_aggregation.type_aggretion === 'new') ||
                (!async_state.mode_scan_unit &&
                  props.agrdm.check &&
                  props.agrdm.new) ||
                (props.agrdm.check &&
                  !props.agrdm.new &&
                  state_sets.type_sets === 'patch') ||
                // Быстрая агрегация
                (props.agrdm.check &&
                  state_aggregation.type_aggretion === 'speed') ||
                (props.agrdm.check &&
                  props.agrdm.new &&
                  state_sets.type_sets === 'patch') ||
                // Проверка набора отсканированный
                (props.agrdm.check && state_sets.type_sets === 'check')
              ? styles.containerItemAgrDmCheck
              : (async_state.mode_scan_unit &&
                  props.agrdm.check &&
                  !props.agrdm.new) ||
                (!props.agrdm.check &&
                  !props.agrdm.new &&
                  state_sets.type_sets === 'patch')
              ? styles.containerItemAgrDmErrorColor
              : styles.containerItemAgrDmCheck,
          ]}
        >
          <Text style={{ color: 'white' }}>{serial || dm}</Text>
          {props.agrdm.parent_item_no != null ? (
            <Text style={{ color: 'white' }}>
              № {props.agrdm.parent_item_no}
            </Text>
          ) : null}
          {props.agrdm.parent_layer_no != null ? (
            <Text style={{ color: 'white' }}>
              {'\u25A4'} {props.agrdm.parent_layer_no}
            </Text>
          ) : null}
        </View>
        <TouchableOpacity
          onPress={() => state_aggregation.removeDMGroup(props.agrdm.dm)}
          style={styles.btnDelete}
        >
          <Text style={styles.btnDeleteText}>Удалить</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  containerItemRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    flexDirection: 'row',
    paddingLeft: 4,
    paddingRight: 4,
  },
  containerItemAgrDm: {
    backgroundColor: '#0000004f',
    borderColor: '#b8b8b8d1',
    borderWidth: 1,
    marginBottom: 2,
    paddingTop: 5,
    paddingBottom: 5,

    borderRadius: 3,
    color: 'white',
  },
  containerItemAgrDmCheck: {
    backgroundColor: '#28ad0d96',
    borderColor: '#28ad0d96',
    borderWidth: 1,
    marginBottom: 2,
    paddingTop: 5,
    paddingBottom: 5,

    borderRadius: 3,
    color: 'white',
  },
  containerItemAgrDmErrorColor: {
    backgroundColor: '#df2727e0',
    borderColor: error,
    borderWidth: 1,
    marginBottom: 2,
    paddingTop: 5,
    paddingBottom: 5,

    borderRadius: 3,
    color: 'white',
  },
  itemContainer: {
    width: '100%',
    minHeight: 32.5,
  },
  btnDelete: {
    position: 'absolute',
    right: -100,
    backgroundColor: 'red',
    width: 85,
    height: '95%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDeleteText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
