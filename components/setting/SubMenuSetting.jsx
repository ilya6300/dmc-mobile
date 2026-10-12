import { Text, StyleSheet } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import { my_lite_grey } from '../../style/var_style';

const SubMenuSetting = props => {
  return <MyText style={styles.subMenu}>{props.body}</MyText>;
};

const styles = StyleSheet.create(
  {
    subMenu: {
      fontSize: 16,
      textAlign: 'center',
      width: '100%',
      marginBottom: 25,
      color: my_lite_grey
    },
  },
);

export default SubMenuSetting;
