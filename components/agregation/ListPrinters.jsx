import { View, ScrollView, Pressable, StyleSheet } from 'react-native';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import async_state from '../service/state/async_state';
import { blackBack, mastBlue, whiteBack } from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import state_printing from '../service/state/state_printing';
import { observer } from 'mobx-react-lite';
import PublicCss from '../../style/PublicCss';
import state_template from '../service/state/state_template';

export const ListPrinters = observer(props => {
  const styles = StyleSheet.create({
    listPrintersContainer: {
      position: 'absolute',
      width: '100%',
      top: 20,
      zIndex: 90,
      backgroundColor: async_state.black_theme ? blackBack : whiteBack,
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
      maxWidth: '80%',
    },
    namePrintingContainer: {
      flexDirection: 'row',
      flexWrap: 'nowrap',
      justifyContent: 'space-between',
    },
  });

  // const [listPrintersFlag, props.setlistPrintersFlag] = useState(false);
  const [listPrinters, setListPrinters] = useState([]);
  const testPrint = async () => {
    const printer = JSON.parse(async_state.printer_reprinting);
    await apiRequest.pingRePrinter(printer.host, printer.port);
  };

  // const getListPrinter = async () => {
  //   const res = await apiRequest.getUnusedPrinters();
  //   const printerStateID = res.find(
  //     p => p.id === JSON.parse(async_state.printer_reprinting).id,
  //   );
  //   if (!printerStateID) {
  //     await async_state.getStoreData(
  //       'printer_reprinting',
  //       JSON.stringify({ name: null }),
  //     );
  //     props.setlistPrintersFlag(true);
  //   }
  //   setListPrinters(res);
  // };

  const changeVisibleList = () => {
    state_template.setParameters('flag_visible_list_templates', false);
    state_printing.setParameters(
      'listPrintersFlag',
      !state_printing.listPrintersFlag,
    );
  };

  const selectedPrinter = async e => {
    state_aggregation.setParameters('printer_free', e);
    await async_state.getStoreData('printer_reprinting', JSON.stringify(e));
    state_printing.setParameters('listPrintersFlag', false);
    // Включение update
    state_printing.setParameters('template_is_update', true);
    // props.setlistPrintersFlag(false);
  };

  const changeVisibleListPrinters = () => {
    state_printing.setParameters(
      'listPrintersFlag',
      !state_printing.listPrintersFlag,
    );
  };

  useEffect(() => {
    const getListPrinterFunc = async () => {
      const res = await state_printing.getListPrinter();
      setListPrinters(res);
      // state_printing.setParameters('listPrintersFlag', true);
      // props.setlistPrintersFlag(true);
    };
    getListPrinterFunc();
    if (async_state.printer_reprinting === '{"name":null}') {
      state_printing.setParameters('listPrintersFlag', true);
      // props.setlistPrintersFlag(true);
    }
  }, []);
  return (
    <View style={PublicCss.styles.w100}>
      <View>
        {async_state.printer_reprinting === '{"name":null}' ? (
          <MyText
            style={styles.namePrinter}
            onPress={changeVisibleListPrinters}
          >
            Выберите принтер
          </MyText>
        ) : (
          <View style={styles.namePrintingContainer}>
            <MyText
              style={styles.namePrinter}
              //state_template.flag_visible_list_templates
              // onPress={() => props.setlistPrintersFlag(!props.listPrintersFlag)}
              onPress={changeVisibleList}
              numberOfLines={4}
              ellipsizeMode="tail"
            >
              Принтер: {JSON.parse(async_state.printer_reprinting).name}
            </MyText>
            <MyText style={styles.namePrinter} onPress={testPrint}>
              ТЕСТ
            </MyText>
          </View>
        )}
      </View>
      {state_printing.listPrintersFlag ? (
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
      ) : null}
    </View>
  );
});
