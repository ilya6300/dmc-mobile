import {View, Text, Pressable, StyleSheet} from 'react-native';
import React from 'react';
import PublicCss from '../../style/PublicCss';
import {tasksGreen} from '../../style/var_style';

export const ItemDocument1C = props => {
  return (
    <Pressable style={PublicCss.styles.taskContainer}>
      <View style={PublicCss.styles.taskItemBody}>
        <Text style={styles.rowContainer}>
          Документ: <Text style={styles.textName}>{props.d.doc_name}</Text>
        </Text>
        <Text style={styles.rowContainer}>
          Организация: {` `}
          <Text style={styles.textName}>{props.d.doc_organization}</Text>
        </Text>
        <Text style={styles.rowContainer}>
          Менеджер: <Text style={styles.textName}>{props.d.doc_manager}</Text>
        </Text>
        <Text>
          Комментарий:{' '}
          <Text style={styles.textName}>{props.d.doc_comment}</Text>
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  rowContainer: {
    marginBottom: 5,
    borderBottomColor: tasksGreen,
    borderBottomWidth: 2,
    borderBottomStyle: 'solid',
    fontSize: 15,
  },
  textName: {
    color: 'black',
    fontSize: 16,
  },
});
