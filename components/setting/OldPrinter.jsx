import { View, StyleSheet } from 'react-native';
import React from 'react';
import { MyText } from '../UI/MyText';
import { RadioBtn_v1 } from '../UI/buttons/RadioBtn_v1';
import { useEffect } from 'react';
import { useState } from 'react';
import async_state from '../service/state/async_state';


export const OldPrinter = () => {
  const [printers, setPrinters] = useState([
    { name: 'ezpl', active: false },
    { name: 'tspl', active: false },
    { name: 'zpl', active: false },
  ]);

  const setOldPrinter = e => {
    setPrinters(printer =>
      printer.map(pr => {
        pr.active = e === pr.name;
        return pr;
      }),
    );
    async_state.getStoreData('old_printer', e);
    console.log(e);
  };

  useEffect(() => {
    setPrinters(printer =>
      printer.map(pr => {
        pr.active = async_state.old_printer === pr.name;
        return pr;
      }),
    );
  }, []);

  return (
    <View style={styles.container}>
      <MyText>Язык "old printer"</MyText>
      <RadioBtn_v1
        value="ezpl"
        active={printers.find(pr => pr.name === 'ezpl').active}
        onValueChange={() => setOldPrinter('ezpl')}
      />
      <RadioBtn_v1
        value="tspl"
        active={printers.find(pr => pr.name === 'tspl').active}
        onValueChange={() => setOldPrinter('tspl')}
      />
      <RadioBtn_v1
        value="zpl"
        active={printers.find(pr => pr.name === 'zpl').active}
        onValueChange={() => setOldPrinter('zpl')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 15,
  },
});
