import { View, StyleSheet, Text } from 'react-native';
import React, { useEffect, useState } from 'react';
import { error, mastBlue, my_lite_grey } from '../../style/var_style';
import { MyText } from './MyText';

export const LoaderBlueRow = ({ crpt, showLabel = true }) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!crpt?.loading) {
      setWidth(0);
      return;
    }
    const timerLoader = setInterval(() => {
      setWidth(prev => (prev < 100 ? prev + 1 : 0));
    }, 10);
    return () => clearInterval(timerLoader);
  }, [crpt?.loading]);

  if (!crpt?.eligible) {
    return (
      <MyText style={styles.notApplicable}>— не применяется</MyText>
    );
  }

  if (crpt.loading) {
    return (
      <View style={styles.containerLine}>
        <View style={[styles.line, { width: `${width}%` }]} />
      </View>
    );
  }

  if (crpt.error) {
    return <Text style={styles.errorText}>{crpt.error}</Text>;
  }

  return (
    <View style={styles.containerCRPT}>
      {showLabel ? (
        <MyText>
          Статус ЦРПТ:{' '}
          <Text style={styles.textResult}>{crpt.status}</Text>
        </MyText>
      ) : (
        <Text style={styles.textResult}>{crpt.status}</Text>
      )}
    </View>
  );
};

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
  },
  textResult: {
    fontWeight: '700',
  },
  notApplicable: {
    color: my_lite_grey,
  },
  errorText: {
    color: error,
    fontWeight: '500',
  },
});
