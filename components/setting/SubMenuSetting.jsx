import { Text, StyleSheet } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';

const SubMenuSetting = props => {
  return <MyText style={styles.subMenu}>{props.body}</MyText>;
};

const styles = StyleSheet.create(
  {
    subMenu: {
      // color: '#625e5ee0',
      fontSize: 16,
      textAlign: 'center',
      width: '100%',
      marginBottom: 25,
    },
  },
);

export default SubMenuSetting;
