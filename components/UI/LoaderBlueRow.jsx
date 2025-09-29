import {View, StyleSheet, Text} from 'react-native';
import React, {useEffect, useLayoutEffect, useState} from 'react';
import {mastBlue} from '../../style/var_style';
import {MyText} from './MyText';
import crptApi from '../service/api/crpt.api';

export const LoaderBlueRow = ({dm}) => {
  let widthLine = 0;

  const getStatus = async () => {
    await crptApi.getCrptStatus(dm);
  };
  useEffect(() => {
    console.log(dm);
    crptApi.resetApi();
    getStatus();
  }, []);
  useEffect(() => {
    const timerLoader = setInterval(() => {
      if (crptApi.crpt_status !== '') {
        clearInterval(timerLoader);
      }
      if (widthLine < 100) {
        widthLine++;
      } else {
        widthLine = 0;
      }
      setWidth(widthLine);
    }, 10);
    return () => timerLoader;
  }, []);
  const [width, setWidth] = useState(widthLine);
  const styles = StyleSheet.create({
    containerCRPT: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    containerLine: {
      height: 5,
      width: '50%',
      position: 'relative',
    },
    line: {
      backgroundColor: mastBlue,
      height: 5,
      width: `${width}%`,
    },
    textResult: {
      fontWeight: '700',
    },
  });

  return (
    <View style={styles.containerCRPT}>
      {crptApi.crpt_status !== '' ? (
        <MyText style={styles.textMargin}>
          Статус ЦРПТ:
          <Text style={styles.textResult}>{crptApi.crpt_status}</Text>
        </MyText>
      ) : (
        <View style={styles.containerLine}>
          <View style={styles.line}></View>
        </View>
      )}
    </View>
  );
};
