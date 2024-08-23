import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import React, {useEffect, useState} from 'react';
import {blackBack, mastBlue, whiteBack} from '../style/var_style';
import {DeviceInfoComponent} from './device/DeviceInfo';

export const ConteinerApp = props => {
  return (
    <View
      style={
        !props.blackTheme ? styles.containerAppWhite : styles.containerAppBlack
      }>
      {props.headerVisible ? (
        <View style={styles.titleContainer}>
          <TouchableOpacity
            onPress={props.onPress}
            style={styles.menuElContainer}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(el => (
              <View
                style={
                  props.active
                    ? styles.menuElementActive
                    : !props.blackTheme
                    ? styles.menuElementBlackTheme
                    : styles.menuElementWhiteTheme
                }
                key={el}></View>
            ))}
          </TouchableOpacity>
          <Text style={styles.title}>{props.name}</Text>
        </View>
      ) : (
        <></>
      )}

      <View style={styles.childrenContainer}>{props.children}</View>
      <View style={styles.footerApp}>
        <DeviceInfoComponent />
      </View>
      {/* <Text>ID клиента</Text> */}
    </View>
  );
};

const styles = StyleSheet.create({
  containerAppWhite: {
    backgroundColor: whiteBack,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 15,
    paddingRight: 15,
    position: 'relative',
  },
  containerAppBlack: {
    backgroundColor: blackBack,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 15,
    paddingRight: 15,
    position: 'relative',
  },
  menuElContainer: {
    width: 30,
    height: 30,
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
  },
  menuElement: {
    width: 8,
    height: 8,
    backgroundColor: 'black',
  },
  menuElementActive: {
    width: 8,
    height: 8,
    backgroundColor: '#2196f3',
  },
  menuElementWhiteTheme: {
    width: 8,
    height: 8,
    backgroundColor: whiteBack,
  },
  menuElementBlackTheme: {
    width: 8,
    height: 8,
    backgroundColor: blackBack,
  },
  titleContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 60,
    // borderColor: 'red',
    // borderWidth: 1,
  },
  title: {
    fontSize: 25,
    fontWeight: '400',
    color: mastBlue,
  },
  footerApp: {
    height: 20,
    margin: 20,
  },
  childrenContainer: {
    flex: 1,
    width: '100%',
    // height: '100%',
  },
});
