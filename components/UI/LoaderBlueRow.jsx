import {View, StyleSheet} from 'react-native';
import React, {useEffect, useLayoutEffect, useState} from 'react';
import {mastBlue} from '../../style/var_style';
import state from '../service/state/state';
import {MyText} from './MyText';
import crptApi from '../service/api/crpt.api';

export const LoaderBlueRow = ({dm}) => {
  let widthLine = 0;
  useLayoutEffect(() => {
    crptApi.resetApi();
    crptApi.getCrptStatus(dm);
  }, []);
  useEffect(() => {
    const timerLoader = setInterval(() => {
      if (crptApi.crpt_status !== '') {
        clearInterval(timerLoader);
      }
      if (widthLine < 100) {
        console.log(widthLine);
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
      // justifyContent: 'center',
      alignItems: 'center',
      gap: 10,
    },
    containerLine: {
      // backgroundColor: mastBlue,
      height: 5,
      width: '50%',
      position: 'relative',
    },
    line: {
      backgroundColor: mastBlue,
      height: 5,
      width: `${width}%`,
      // width: '100%',
    },
  });

  return (
    <View style={styles.containerCRPT}>
      {crptApi.crpt_status !== '' ? (
        <MyText style={styles.textMargin}>
          Статус ЦРПТ: {crptApi.crpt_status}
        </MyText>
      ) : (
        <View style={styles.containerLine}>
          <View style={styles.line}></View>
        </View>
      )}
    </View>
  );
};
