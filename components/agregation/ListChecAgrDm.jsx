import {StyleSheet, ScrollView} from 'react-native';
import React, {useEffect} from 'react';
import {ItemCheckDm} from './ItemCheckDm';

export const ListChecAgrDm = ({agrCollection}) => {
  useEffect(() => {
    console.log(agrCollection);
  }, []);
  return (
    <ScrollView style={styles.containerListAgregate}>
      {agrCollection.map(agrdm => (
        <ItemCheckDm agrdm={agrdm} key={agrdm.dm} />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  containerListAgregate: {
    width: '100%',
  },
});
