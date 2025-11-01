import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import async_state from '../service/state/async_state';
import { blackBack, mastBlue, whiteBack } from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';

export const ListPrinters = props => {
  const styles = StyleSheet.create({
    listPrintersContainer: {
      zIndex: 90,
      width: '100%',
      position: 'absolute',
      backgroundColor: async_state.black_theme ? blackBack : whiteBack,
      top: 20,
      // bottom: 50,
      // marginTop: 50,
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
    listPrinterComponentMyTextName: {
      fontSize: 17,
    },
    listPrinterComponentMyText: {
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
    const printerStateID = res.find(
      p => p.id === JSON.parse(async_state.printer_reprinting).id,
    );
    if (!printerStateID) {
      await async_state.getStoreData(
        'printer_reprinting',
        JSON.stringify({ name: null }),
      );
      setlistPrintersFlag(true);
    }
    setListPrinters(res);
  };

  const selectedPrinter = async e => {
    state_aggregation.setParameters('printer_free', e);
    await async_state.getStoreData('printer_reprinting', JSON.stringify(e));
    setlistPrintersFlag(false);
  };

  useLayoutEffect(() => {
    getListPrinter();
    if (async_state.printer_reprinting === '{"name":null}') {
      setlistPrintersFlag(true);
    }
  }, []);

  return (
    <View>
      <View>
        {async_state.printer_reprinting === '{"name":null}' ? (
          <MyText
            style={styles.namePrinter}
            onPress={() => setlistPrintersFlag(!listPrintersFlag)}
          >
            Выберите принтер
          </MyText>
        ) : (
          <View style={styles.namePrintingContainer}>
            <MyText
              style={styles.namePrinter}
              onPress={() => setlistPrintersFlag(!listPrintersFlag)}
            >
              Принтер:
              {JSON.parse(async_state.printer_reprinting).name}
            </MyText>
            <MyText style={styles.namePrinter} onPress={testPrint}>
              ТЕСТ
            </MyText>
          </View>
        )}
      </View>
      {listPrintersFlag ? (
        <ScrollView style={styles.listPrintersContainer}>
          {listPrinters.map(p => (
            <Pressable
              onPress={() => selectedPrinter(p)}
              style={styles.listPrinterComponent}
              key={p.id}
            >
              <MyText
                style={[
                  styles.listPrinterComponentMyText,
                  styles.listPrinterComponentMyTextName,
                ]}
              >
                Имя: {p.name}
              </MyText>
              <MyText style={styles.listPrinterComponentMyText}>
                host: {p.host}
              </MyText>
              <MyText style={styles.listPrinterComponentMyText}>
                port: {p.port}
              </MyText>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <></>
      )}
    </View>
  );
};
