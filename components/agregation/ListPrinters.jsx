import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import React, {useLayoutEffect, useState} from 'react';
import async_state from '../service/state/async_state';
import {mastBlue, whiteBack} from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import {MyText} from '../UI/MyText';
import iconRefresh from '../images/refresh.png';
import state_aggregation from '../service/state/state_aggregation';
import state_variable from '../service/state/state_variable';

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
        JSON.stringify({name: null}),
      );
      setlistPrintersFlag(true);
    }
    console.log(printerStateID);
    setListPrinters(res);
  };

  const selectedPrinter = async e => {
    state_aggregation.setParameters('printer_free', e);
    await async_state.getStoreData('printer_reprinting', JSON.stringify(e));
    setlistPrintersFlag(false);
  };

  useLayoutEffect(() => {
    console.log(1, state_aggregation.aggregationCollection.printing_date);
    getListPrinter();
    if (async_state.printer_reprinting === '{"name":null}') {
      setlistPrintersFlag(true);
    }
    console.log(2, state_aggregation.aggregationCollection.printing_date);
  }, []);

  // const refreshPrinter = async () => {
  //   try {
  //     state_aggregation.printCodeAggregation();
  //   } catch (e) {
  //     console.error(e);
  //   }

  //   // await state_aggregation.refreshPrinterData(state_aggregation.printer_free);
  // };

  return (
    <View>
      <View>
        {async_state.printer_reprinting === '{"name":null}' ? (
          <MyText
            style={styles.namePrinter}
            onPress={() => setlistPrintersFlag(!listPrintersFlag)}>
            Выберите принтер
          </MyText>
        ) : (
          <View style={styles.namePrintingContainer}>
            <MyText
              style={styles.namePrinter}
              onPress={() => setlistPrintersFlag(!listPrintersFlag)}>
              Принтер:
              {JSON.parse(async_state.printer_reprinting).name}
            </MyText>
            <MyText style={styles.namePrinter} onPress={testPrint}>
              ТЕСТ
            </MyText>
            {/* <TouchableOpacity onPress={refreshPrinter}>
              <Image source={iconRefresh} />
            </TouchableOpacity> */}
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
              <MyText
                style={[
                  styles.listPrinterComponentMyText,
                  styles.listPrinterComponentMyTextName,
                ]}>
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
