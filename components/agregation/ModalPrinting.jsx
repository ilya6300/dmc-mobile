import {View, StyleSheet, Button, Image} from 'react-native';
import React from 'react';
import {observer} from 'mobx-react-lite';
import async_state from '../service/state/async_state';
import {blackBack, whiteBack} from '../../style/var_style';
import {MyText} from '../UI/MyText';
import state from '../service/state/state';
import apiRequest from '../service/api/api.request';
import state_aggregation from '../service/state/state_aggregation';
import QRScan from '../scanning/QRScan';
import {BroadcastReceiverScaner} from '../scanning/BroadcastReceiverScaner';
import printingProgress from '../images/printing_progress.gif';

export const ModalPrinting = observer(({completePrinting}) => {
  const repetPrinting = async () => {
    state.setPrintingInProgress(true);
    await apiRequest.tsdPrinting(
      state_aggregation.aggregationCollection.printing_date,
    );
  };

  const CompleteInfo = observer(() => {
    return (
      <View style={styles.containerModalPrint}>
        <MyText style={styles.infoTextHeader}>
          Контрольное окно печати агрегата.
        </MyText>
        <MyText>
          host принтера:
          {state_aggregation.aggregationCollection.printing_date !== null
            ? `${state_aggregation.aggregationCollection.printing_date.setting_printer.host} порт принтера ${async_state.port_print_station}`
            : 'не удалось получить принтер'}
        </MyText>
        <MyText style={styles.infoText}>
          Тип принтера:
          {
            state_aggregation.aggregationCollection.printing_date
              ?.setting_printer.type_printer
          }
        </MyText>
        <MyText style={styles.infoText}>
          Шаблон печати:{' '}
          {state_aggregation.aggregationCollection.printing_date?.template_str.template.slice(
            0,
            50,
          )}
          ...
        </MyText>
        {/* <View style={styles.imgPrintContainer}> */}
        {/* <View></View> */}
        {/* <Image style={styles.imgPrinting} source={printingProgress} /> */}
        {/* </View> */}

        <MyText style={styles.infoText}>
          Этикетка агрегата отправлена на печать. Проверьте, пожалуйста, принтер
          и подтвердите, что этикетка успешно распечатана.
        </MyText>
        <Button
          onPress={() =>
            state_aggregation.printCodeAggregation(
              state_aggregation.aggregationCollection.level,
            )
          }
          title="Распечатать повторно"
        />
      </View>
    );
  });

  return (
    <View style={styles.containerModalPrint}>
      {state.printing_in_progress ? (
        <>
          <Image style={styles.imgPrinting} source={printingProgress} />
          <MyText>
            host принтера:
            {state_aggregation.aggregationCollection.printing_date !== null
              ? `${state_aggregation.aggregationCollection.printing_date.setting_printer.host} порт принтера ${async_state.port_print_station}`
              : 'не удалось получить принтер'}
          </MyText>
          <Button onPress={repetPrinting} title="Напечатать повторно" />
        </>
      ) : (
        <>
          {async_state.scan_camera ? (
            <QRScan aggregat_check_print={true} scanFunc={completePrinting}>
              <CompleteInfo />
            </QRScan>
          ) : (
            <View>
              <BroadcastReceiverScaner
                aggregat_check_print={true}
                scanFunc={completePrinting}
              />
              <CompleteInfo />
            </View>
          )}
        </>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  containerModalPrint: {
    width: '100%',
    height:
      state_aggregation.type_aggretion === 'serialization'
        ? state.hDisplay * 0.75
        : state.hDisplay * 0.8,
    justifyContent: 'space-between',
    zIndex: 199,
  },
  containerInfo: {
    position: 'absolute',
    top: 30,
    gap: 5,
    display: 'flex',
    justifyContent: 'space-around',
    height: '100%',
  },
  imgPrinting: {
    width: 120,
    height: 130,
    opacity: 0.3,
    left: '100%',
  },
  infoTextHeader: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    borderRadius: 8,
    fontSize: 22,
  },
  infoText: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    borderRadius: 8,
    fontSize: 16,
  },
  imgPrintContainer: {
    display: 'flex',
    justifyContent: 'space-around',
    flexDirection: 'row',
    left: 0,
  },
});
