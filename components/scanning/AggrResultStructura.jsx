import { View, Text, StyleSheet, Image } from 'react-native';
import { MyText } from '../UI/MyText';
import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import apiRequest from '../service/api/api.request';
import state from '../service/state/state';
import imageLineStructure from '../images/line_structure_v1.png';
import imageLineStructureWhite from '../images/line_structure_v1_white.png';
import { mastBlue } from '../../style/var_style';
import async_state from '../service/state/async_state';

export const AggrResultStructura = observer(({ result }) => {
  const [parentAggregate, setParentAggregate] = useState('');
  const [parentAggregateTwo, setParentAggregateTwo] = useState('');

  const checkParent = async () => {
    const res = await apiRequest.getAggregationID(result.aggregate);
    if (res) {
      if (res.parent_id !== null) {
        setParentAggregate(res.parent_id);
        const resTwo = await apiRequest.getAggregationID(res.parent_id);

        if (resTwo) {
          if (resTwo.parent_id !== null) {
            console.log('!resTwo', resTwo);
            setParentAggregateTwo(resTwo.parent_id);
          }
        }
      }
    }
  };

  useEffect(() => {
    checkParent();
  }, []);
  // const aggregatInfo = await apiRequest.getAggregationID(dm_id.dm);
  return (
    <View style={styles.borderContainer}>
      <MyText>
        Код:{' '}
        <Text style={(styles.textResult, styles.textScanColor)}>
          {result.code}
        </Text>
      </MyText>
      <MyText>
        <View style={styles.structureZero}>
          <Image
            style={styles.imagestructure}
            source={
              !async_state.black_theme
                ? imageLineStructure
                : imageLineStructureWhite
            }
          />
          <MyText>
            {' '}
            <MyText style={styles.textResult}>
              {result.aggregate !== null && result.aggregate !== ''
                ? result.aggregate
                : 'Не в агрегате'}
            </MyText>
          </MyText>
        </View>
      </MyText>
      {parentAggregate !== '' ? (
        <>
          <View style={styles.structureTwo}>
            <Image
              style={styles.imagestructure}
              source={
                !async_state.black_theme
                  ? imageLineStructure
                  : imageLineStructureWhite
              }
            />
            <MyText style={styles.textResult}>{parentAggregate}</MyText>
          </View>
        </>
      ) : (
        <></>
      )}
      {parentAggregateTwo !== '' ? (
        <>
          <View style={styles.structureThree}>
            <Image
              style={styles.imagestructure}
              source={
                !async_state.black_theme
                  ? imageLineStructure
                  : imageLineStructureWhite
              }
            />
            <MyText style={styles.textResult}>{parentAggregateTwo}</MyText>
          </View>
        </>
      ) : (
        <></>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  borderContainer: {
    borderWidth: 1,
    borderColor: !async_state.black_theme ? 'black' : 'white',
    borderStyle: 'solid',

    borderRadius: 6,
    width: state.wDisplay * 0.9,
    paddingTop: 5,
    paddingBottom: 5,
    paddingLeft: 5,
    paddingRight: 5,
  },
  structureZero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    width: state.wDisplay * 0.89,
    paddingLeft: 2,
    paddingRight: 30,
    paddingTop: 5,
  },
  structureOne: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingLeft: 2,
    // paddingRight: 15,
    paddingTop: 5,
  },
  structureTwo: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingLeft: 20,
    // paddingRight: 15,
    paddingTop: 5,
  },
  structureThree: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingLeft: 40,
    // paddingRight: 15,
    paddingTop: 5,
  },
  textScanColor: {
    color: mastBlue,
  },
  textResult: {
    fontWeight: '700',
    paddingRight: 15,
  },
});
