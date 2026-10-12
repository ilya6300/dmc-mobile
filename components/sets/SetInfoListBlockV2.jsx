import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

import React, { useState } from 'react';
import PublicCss from '../../style/PublicCss';
import { ProgressBarSeccess } from '../UI/ProgressBarSeccess';
import { ItemCheckDm } from '../agregation/ItemCheckDm';
import async_state from '../service/state/async_state';
import state_aggregation from '../service/state/state_aggregation';
import { observer } from 'mobx-react-lite';
import state_sets from '../service/state/state_sets';
import state from '../service/state/state';
import { MyText } from '../UI/MyText';
import { blackBack, mastBlue, whiteBack } from '../../style/var_style';

export const SetInfoListBlockV2 = observer(() => {
  const styles = StyleSheet.create({
    tabRow: {
      //   width: state.wDisplay,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: state.wDisplay * 0.2,
      marginBottom: state_sets.type_sets === 'new' ? 0 : -8,
    },
    tabNoActive: {
      color: !async_state.black_theme ? blackBack : whiteBack,
      borderWidth: 1,
      borderColor: mastBlue,
      borderStyle: 'solid',
      paddingTop: 3,
      paddingBottom: 3,
      paddingLeft: 10,
      paddingRight: 10,
      margin: 2,
      borderRadius: 4,
      minWidth: state.wDisplay * 0.35,
      textAlign: 'center',
    },
    tabActive: {
      color: whiteBack,
      backgroundColor: mastBlue,
      paddingTop: 3,
      paddingBottom: 3,
      paddingLeft: 10,
      paddingRight: 10,
      margin: 2,
      borderRadius: 4,
      minWidth: state.wDisplay * 0.35,
      textAlign: 'center',
    },
    listCode: {
      height:
        state_sets.type_sets !== 'check'
          ? state.hDisplay *
            (state_aggregation.isParallelBuildActive() ? 0.4 : 0.5)
          : state.hDisplay * 0.64,
    },
  });

  const [tabProductions, setTabProductions] = useState(true);

  const tabMenu = [
    {
      name: 'prod',
      nameRu: 'Продукция',
    },
    {
      name: 'code',
      nameRu: 'Коды',
    },
  ];

  const showProductProgress =
    state_sets.type_sets !== 'new' ||
    state_sets.setCollection.counter !== state_sets.setCollection.size ||
    async_state.aggr_tipografiya;

  return (
    <>
      <View style={styles.tabRow}>
        {tabMenu.map(item => (
          <TouchableOpacity
            key={item.name}
            onPress={() => setTabProductions(item.name === 'prod')}
          >
            <MyText
              style={
                (item.name === 'prod') === tabProductions
                  ? styles.tabActive
                  : styles.tabNoActive
              }
            >
              {item.nameRu}
            </MyText>
          </TouchableOpacity>
        ))}
      </View>

      {state_sets.type_sets === 'new' ? (
        <MyText style={{ textAlign: 'center' }}>
          Наборов {state_sets.type_sets === 'new' ? 'собрано' : 'проверено'}{' '}
          {state_sets.setCollection.counter} из {state_sets.setCollection.size}
        </MyText>
      ) : (
        <View style={PublicCss.styles.mb10}></View>
      )}

      {tabProductions ? (
        <ScrollView style={styles.listCode}>
          {showProductProgress
            ? state_sets.setCollection.set.map(s => (
                <View key={s.gtin}>
                  <MyText>{s.name}</MyText>

                  <ProgressBarSeccess size={s.amount} counter={s.data.length}>
                    <MyText>
                      {state_sets.type_sets === 'new'
                        ? 'собрано'
                        : state_sets.type_sets === 'patch'
                        ? 'в наборе'
                        : 'проверено'}{' '}
                      {s.data.length} из {s.amount}
                    </MyText>
                  </ProgressBarSeccess>
                </View>
              ))
            : null}
        </ScrollView>
      ) : (
        <ScrollView style={styles.listCode}>
          {state_aggregation.aggregationCollection.group.map(agrdm => (
            <ItemCheckDm key={agrdm.dm} agrdm={agrdm} />
          ))}
        </ScrollView>
      )}
    </>
  );
});
