import { View, Text, Pressable, StyleSheet } from 'react-native';
import React from 'react';
import PublicCss from '../../style/PublicCss';
import { my_lite_grey, tasksGreen } from '../../style/var_style';

export const ItemDocument1C = props => {
  const styles = StyleSheet.create({
    rowContainer: {
      marginBottom: 5,
      borderBottomColor:
        props.d.tsd_status_client !== 'done' ? tasksGreen : my_lite_grey,
      borderBottomWidth: 2,
      borderBottomStyle: 'solid',
      fontSize: 13,
      color: 'black',
    },
    textName: {
      color: 'black',
      fontSize: 16,
    },
  });

  return (
    <Pressable
      onPress={
        props.d.tsd_status_client !== 'done'
          ? () => props.viewDocument(props.d)
          : null
      }
      style={
        props.d.tsd_status_client !== 'done'
          ? PublicCss.styles.taskContainer
          : PublicCss.styles.taskContainerDisable
      }
    >
      <View style={PublicCss.styles.taskItemBody}>
        <Text style={styles.rowContainer}>
          <Text style={styles.textName}>{props.d.doc_name}</Text>
        </Text>
        <Text style={styles.rowContainer}>
          Организация: {` `}
          <Text style={styles.textName}>{props.d.doc_organization}</Text>
        </Text>
        <Text style={styles.rowContainer}>
          Менеджер: <Text style={styles.textName}>{props.d.doc_manager}</Text>
        </Text>
        <Text style={styles.rowContainer}>
          Комментарий:{' '}
          <Text style={styles.textName}>{props.d.doc_comment}</Text>
        </Text>
      </View>
    </Pressable>
  );
};
