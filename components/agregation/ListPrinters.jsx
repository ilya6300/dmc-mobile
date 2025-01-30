import {View, Text, ScrollView, Pressable, StyleSheet} from 'react-native';
import React, {useLayoutEffect, useState} from 'react';
import async_state from '../service/state/async_state';
import {mastBlue, whiteBack} from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import state from '../service/state/state';

export const ListPrinters = props => {
  const styles = StyleSheet.create({
    listPrintersContainer: {
      width: '100%',
      marginBottom: 50,
      height: props.height,
    },
    listPrinterComponent: {
      backgroundColor: mastBlue,
      borderRadius: 8,
      margin: 5,
      paddingBottom: 4,
      paddingTop: 4,
      paddingLeft: 6,
      paddingRight: 6,
    },
    listPrinterComponentTextName: {
      fontSize: 17,
    },
    listPrinterComponentText: {
      color: whiteBack,
    },
    namePrinter: {
      fontSize: 16,
      color: mastBlue,
    },
    namePrintingContainer: {
      flexDirection: 'row',
      flexWrap: 'nowrap',
      justifyContent: 'space-between',
    },
  });

  const [listPrintersFlag, setlistPrintersFlag] = useState(false);
  const [listPrinters, setListPrinters] = useState([]);
  const testPrint = async () => {
    await apiRequest.pingRePrinter();
  };

  const getListPrinter = async () => {
    const res = await apiRequest.getUnusedPrinters();
    console.log(res);
    console.log(
      'JSON.parse(async_state.prfffinter_reprinting)',
      typeof async_state.printer_reprinting,
    );
    const printerStateID = res.find(
      p => p.id === JSON.parse(async_state.printer_reprinting).id,
    );
    console.log(
      'printerStateID ====',
      printerStateID,
      async_state.printer_reprinting,
    );
    if (!printerStateID) {
      await async_state.getStoreData(
        'printer_reprinting',
        JSON.stringify({name: null}),
      );
      setlistPrintersFlag(true);
    }
    setListPrinters(res);
  };

  const selectedPrinter = async e => {
    // console.log('selectedPrinter', JSON.stringify(e));
    await async_state.getStoreData('printer_reprinting', JSON.stringify(e));
    setlistPrintersFlag(false);
  };

  useLayoutEffect(() => {
    console.log(
      'async_state.printer_reprinting sdsd',
      typeof async_state.printer_reprinting,
      // JSON.parse(async_state.printer_reprinting),
    );
    getListPrinter();
    // const printerStateID =
    if (async_state.printer_reprinting === '{"name":null}') {
      // const p = JSON.parse(async_state.printer_reprinting);
      // console.log('printer_reprinting', p, typeof p);
      setlistPrintersFlag(true);
    }
  }, []);

  return (
    <View>
      <View>
        {async_state.printer_reprinting === '{"name":null}' ? (
          <Text
            style={styles.namePrinter}
            onPress={() => setlistPrintersFlag(!listPrintersFlag)}>
            Выберите принтер
          </Text>
        ) : (
          <View style={styles.namePrintingContainer}>
            <Text
              style={styles.namePrinter}
              onPress={() => setlistPrintersFlag(!listPrintersFlag)}>
              Принтер:
              {JSON.parse(async_state.printer_reprinting).name}
            </Text>
            <Text style={styles.namePrinter} onPress={testPrint}>
              ТЕСТ
            </Text>
          </View>
        )}
      </View>
      {listPrintersFlag ? (
        <ScrollView style={styles.listPrintersContainer}>
          {listPrinters.map(p => (
            <Pressable
              onPress={() => selectedPrinter(p)}
              style={styles.listPrinterComponent}
              key={p.id}>
              <Text
                style={[
                  styles.listPrinterComponentText,
                  styles.listPrinterComponentTextName,
                ]}>
                Имя: {p.name}
              </Text>
              <Text style={styles.listPrinterComponentText}>
                host: {p.host}
              </Text>
              <Text style={styles.listPrinterComponentText}>
                port: {p.port}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <></>
      )}
    </View>
  );
};
