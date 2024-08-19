import {View, Text, StyleSheet} from 'react-native';
import React from 'react';

const SubMenuSetting = props => {
  return <Text style={styles.subMenu}>{props.body}</Text>;
};

const styles = StyleSheet.create({
  subMenu: {
    color: '#625e5ee0',
    fontSize: 16,
    textAlign: 'right',
    width: '100%',
    marginBottom: 25,
  },
});

export default SubMenuSetting;
