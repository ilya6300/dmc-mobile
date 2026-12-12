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
import state_status from '../service/state/state_status';
import { fetchParentChain } from './parentChainUtils';
import {
  ParentAggregateChainTable,
  isWeightMeasureUnit,
} from './ParentAggregateChainTable';

export const AggrResultStructura = observer(({ result }) => {
  const [parentChain, setParentChain] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadParentChain = async () => {
      const aggregate = result?.aggregate;
      if (!aggregate || aggregate === '' || aggregate === 'Не в агрегате') {
        if (!cancelled) {
          setParentChain([]);
        }
        return;
      }

      const codePreview =
        String(aggregate).length > 24
          ? `${String(aggregate).slice(0, 24)}…`
          : String(aggregate);
      console.log(
        `Структура агрегата: загрузка состава цепочки, код ${codePreview}`,
      );

      try {
        if (!cancelled) {
          setParentChain([]);
        }
        const visited = new Set();
        const chain = await fetchParentChain(
          aggregate,
          apiRequest.getAggregationID,
          visited,
          state_status.status_dm_info,
        );
        if (!cancelled) {
          setParentChain(chain);
        }
      } catch (e) {
        console.error(
          'Структура агрегата: не удалось загрузить состав цепочки',
          e?.message ?? e,
        );
        if (!cancelled) {
          setParentChain([]);
        }
      }
    };

    loadParentChain();

    return () => {
      cancelled = true;
    };
  }, [result?.aggregate]);

  return (
    <View style={styles.borderContainer}>
      <MyText>
        Код:{' '}
        <Text style={(styles.textResult, styles.textScanColor)}>
          {result.code}
        </Text>
      </MyText>
      {(result?.aggregate == null || result.aggregate === '' || result.aggregate === 'Не в агрегате') && (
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
              <MyText style={styles.textResult}>Не в агрегате</MyText>
            </MyText>
          </View>
        </MyText>
      )}

      <ParentAggregateChainTable
        rows={parentChain}
        showWeight={isWeightMeasureUnit(result?.unit)}
      />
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
  imagestructure: {
    height: 20,
    resizeMode: 'contain',
  },
  textScanColor: {
    color: mastBlue,
  },
  textResult: {
    fontWeight: '700',
    paddingRight: 15,
  },
});
