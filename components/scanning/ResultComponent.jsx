import { View, StyleSheet, ScrollView, Button, Text } from 'react-native';
import React, { useEffect } from 'react';
import { MyText } from '../UI/MyText';
import { observer } from 'mobx-react-lite';
import { LoaderBlueRow } from '../UI/LoaderBlueRow';
import auto_test_state from '../service/state/auto_test_state';
import { AggrResultStructura } from './AggrResultStructura';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state from '../service/state/state';
import PublicCss from '../../style/PublicCss';
import { RenderMeasureUnit } from './RenderMeasureUnit';

export const ResultComponent = observer(
  ({ setModalInfo, result, setDMFlag }) => {
    const styles = StyleSheet.create({
      resultContainerScanning: {
        // flex: 1,
        justifyContent: 'space-between',
        // paddingBottom: 40,
        width: '100%',
      },
      infoContainer: {
        // paddingTopTop: 20,
        // marginBottom: 10,
        fontSize: 17,
        height: '90%',
      },
      textMargin: {
        marginBottom: 8,
      },
      textResult: {
        fontWeight: '700',
      },
    });

    useEffect(() => {
      if (auto_test_state.auto_test) {
        setTimeout(() => {
          setModalInfo(false);
        }, 2000);
      }
    }, []);

    const closeResultContainer = () => {
      setDMFlag(false);
      setModalInfo(false);
    };
    return (
      <View style={PublicCss.styles.containerAgregation}>
        <ScrollView style={styles.infoContainer}>
          <MyText style={styles.textMargin}>
            <AggrResultStructura result={result} />
          </MyText>
          <MyText style={styles.textMargin}>
            GTIN: <Text style={styles.textResult}>{result.gtin} </Text>
          </MyText>
          <MyText style={styles.textMargin}>
            Продукция:{' '}
            <Text style={styles.textResult}>{result.production}</Text>
          </MyText>
          <MyText style={styles.textMargin}>
            Статус:{' '}
            <Text
              style={[styles.textResult, { color: result.status_dm_color }]}
            >
              {result.status}
            </Text>
          </MyText>

          <LoaderBlueRow crpt={state.structureDm.crpt} />
          <MyText style={styles.textMargin}>
            Дата производства:{' '}
            <Text style={styles.textResult}>{result.dateProduction}</Text>
          </MyText>
          {result.dateSer !== null ? (
            <MyText style={styles.textMargin}>
              Дата сериализации:{' '}
              <Text style={styles.textResult}>{result.dateSer}</Text>
            </MyText>
          ) : null}
          <MyText style={styles.textMargin}>
            Дата эмиссии:{' '}
            <Text style={styles.textResult}>{result.emission_date}</Text>
          </MyText>
          <MyText style={styles.textMargin}>
            Номер задания: <Text style={styles.textResult}>{result.task}</Text>
          </MyText>
          <MyText style={styles.textMargin}>
            Дата задания:{' '}
            <Text style={styles.textResult}>{result.date_task}</Text>
          </MyText>
          <RenderMeasureUnit result={result} styles={styles} />
          <MyText style={styles.textMargin}>
            Статус задания:{' '}
            <Text style={styles.textResult}>{result.status_task}</Text>
          </MyText>
          {result.parent_item_no && (
            <MyText style={styles.textMargin}>
              № вложения в агрегате:{' '}
              <Text
                style={styles.textResult}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {result.parent_item_no}
              </Text>
            </MyText>
          )}
        </ScrollView>
        <BtnStyle
          onPress={closeResultContainer}
          title="Закрыть"
          style={{ width: state.wDisplay * 0.9 }}
        />
      </View>
    );
  },
);
