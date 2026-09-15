import {View, Text, BackHandler, StyleSheet} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
// import { hideNavigationBar } from 'react-native-navigation-bar-color';

export const BackHandlerComponent = () => {
  const [visibleMessage, setVisibleMessage] = useState(false);
  const hideMessageTimerRef = useRef(null);

  useEffect(() => {
    const backAction = () => {
      setVisibleMessage(true);
      return true;
    };
    // hideNavigationBar();
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );
    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    if (!visibleMessage) {
      return undefined;
    }
    hideMessageTimerRef.current = setTimeout(() => {
      setVisibleMessage(false);
    }, 3000);
    return () => {
      if (hideMessageTimerRef.current) {
        clearTimeout(hideMessageTimerRef.current);
        hideMessageTimerRef.current = null;
      }
    };
  }, [visibleMessage]);

  if (visibleMessage) {
    return (
      <View style={styles.visibleContainer}>
        <Text style={styles.textMsg}>
          Во время выполнения задания, выход из приложения запрещён
        </Text>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  visibleContainer: {
    zIndex: 999,
    width: '100%',
    position: 'absolute',
    bottom: 0,
    left: 0,
    backgroundColor: '#000000d6',
    paddingTop: 8,
    paddingBottom: 8,
    paddingLeft: 12,
    paddingRight: 12,
    borderRadius: 8,
  },
  textMsg: {
    color: 'white',
  },
});
