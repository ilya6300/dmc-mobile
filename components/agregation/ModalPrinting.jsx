import { View, StyleSheet, Button, Image } from 'react-native';
import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import async_state from '../service/state/async_state';
import { MyText } from '../UI/MyText';
import state from '../service/state/state';
import apiRequest from '../service/api/api.request';
import state_aggregation from '../service/state/state_aggregation';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import printingProgress from '../images/printing_progress.gif';
import state_scan_code from '../service/state/state_scan_code';
import PublicCss from '../../style/PublicCss';
// import { ModeAggregatePrinter } from './ModeAggregatePrinter';
import state_status from '../service/state/state_status';
import { BtnStyle } from '../UI/buttons/BtnStyle';

export const ModalPrinting = observer(({ completePrinting, lvl }) => {
  const [queryTipografiya, setQueryTipografiya] = useState(false);
  const [scanAggr, setScanAggr] = useState('');

  const completePrintingYes = async () => {
    // setQueryTipografiya(true);
    await completePrinting(scanAggr, lvl);
  };

  useEffect(() => {
    console.log(
      '!!!',
      state_status.status_printer.error,
      state_status.status_printer.error,
    );
  }, []);

  const scanFuncTipografiya = async aggr_id => {
    try {
      console.log('!scanFuncTipografiya', state_scan_code.type_tipografiya);
      setScanAggr(aggr_id);
      if (
        state_scan_code.type_tipografiya[lvl]?.type_code === '' ||
        !state_scan_code.type_tipografiya[lvl]?.type_code
      ) {
        setQueryTipografiya(true);
      } else {
        await completePrinting(aggr_id);
      }
      console.log(
        '!state_scan_code.type_tipografiya',
        state_scan_code.type_tipografiya,
      );
    } catch (e) {
      console.error('Ошибка при сканирование типографского кода', e);
    }
  };

  const repetPrinting = async () => {
    state.setPrintingInProgress(true);
    await apiRequest.tsdPrinting(
      state_aggregation.aggregationCollection.printing_date,
    );
  };

  const CompleteInfo = observer(() => {
    return (
      <View style={styles.containerModalPrint}>
        {/* <ModeAggregatePrinter height={state.hDisplay * 0.5} /> */}
        {!state_status.status_printer.error ? (
          <>
            <MyText style={styles.infoTextHeader}>
              Контрольное окно печати агрегата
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
              {state_aggregation.aggregationCollection.printing_date
                ?.template_str?.template
                ? state_aggregation.aggregationCollection.printing_date?.template_str?.template.slice(
                    0,
                    50,
                  )
                : ''}
              ...
            </MyText>
          </>
        ) : (
          <>
            <MyText> 4444 {state_status.status_printer.error}</MyText>
          </>
        )}

        <MyText style={styles.infoText}>
          Этикетка агрегата отправлена на печать. Проверьте, пожалуйста, принтер
          и подтвердите, что этикетка успешно распечатана.
        </MyText>
        <Button
          onPress={() => state_aggregation.printCodeAggregation(lvl)}
          title="Распечатать повторно"
        />
      </View>
    );
  });

  const CompleteInfoTipografiya = observer(() => {
    return (
      <View style={styles.containerModalPrint}>
        {/* <Timer time={15} func={setTimerFlag} /> */}
        {/* <ModeAggregatePrinter height={state.hDisplay * 0.6} /> */}
        <MyText style={styles.infoTextHeader}>
          Контрольное окно проверки типографского агрегата
        </MyText>

        <MyText style={styles.infoText}>
          Отсканируйте заранее подготовленный код агрегата. Он не должен быть
          меньше 18 символов
        </MyText>
      </View>
    );
  });
  if (!async_state.aggr_tipografiya) {
    return (
      <View style={styles.containerModalPrint}>
        {state.printing_in_progress ? (
          <>
            {/* <Image style={styles.imgPrinting} source={printingProgress} /> */}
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
  }

  if (async_state.aggr_tipografiya && !queryTipografiya) {
    return (
      <View style={styles.containerModalPrint}>
        {async_state.scan_camera ? (
          <QRScan aggregat_check_print={true} scanFunc={scanFuncTipografiya}>
            <CompleteInfoTipografiya />
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner
              aggregat_check_print={true}
              scanFunc={scanFuncTipografiya}
            />
            <CompleteInfoTipografiya />
          </View>
        )}
      </View>
    );
  }
  if (async_state.aggr_tipografiya && queryTipografiya) {
    return (
      <View style={styles.containerModalPrint}>
        {async_state.scan_camera ? (
          <QRScan aggregat_check_print={true} scanFunc={scanFuncTipografiya}>
            <MyText style={styles.infoTextHeader}>
              Контрольное окно проверки типографского агрегата
            </MyText>
            <MyText style={styles.infoText}>
              Вы отсканировали {state_scan_code.scan_dm}. Подтвердите, чтобы
              собрать агрегат и будет сохранен формат кода агрегата. Все
              последующие коды должны соответствовать этому формату
            </MyText>
            <MyText style={styles.infoText}>
              Это сообщение будет показано единожды, до подтверждения формата
              кода агрегата
            </MyText>
            <View style={PublicCss.styles.btnContainer_sb}>
              {/* <Button onPress={completePrintingYes} title="Подтвердить" /> */}
              <BtnStyle
                title="Подтвердить"
                style={{ width: state.wDisplay * 0.4 }}
                onPress={completePrintingYes}
              />
              {/* <Button
                  onPress={() => setQueryTipografiya(false)}
                  title="Отменить"
                /> */}
              <BtnStyle
                title="Отменить"
                style={{ width: state.wDisplay * 0.4 }}
                onPress={() => setQueryTipografiya(false)}
              />
            </View>
          </QRScan>
        ) : (
          <>
            <BroadcastReceiverScaner
              aggregat_check_print={true}
              scanFunc={scanFuncTipografiya}
            />
            <MyText style={styles.infoTextHeader}>
              Контрольное окно проверки типографского агрегата.
            </MyText>
            <MyText style={styles.infoText}>
              Вы отсканировали {state_scan_code.scan_dm}. Подтвердите, чтобы
              собрать агрегат и будет сохранен формат кода агрегата. Все
              последующие коды должны соответствовать этому формату.
            </MyText>
            <MyText style={styles.infoText}>
              Это сообщение будет показано единожды, до подтверждения формата
              кода агрегата
            </MyText>
            <View style={PublicCss.styles.btnContainer_sb}>
              {/* <Button onPress={completePrintingYes} title="Подтвердить" /> */}
              <BtnStyle
                title="Подтвердить"
                style={{ width: state.wDisplay * 0.4 }}
                onPress={completePrintingYes}
              />
              {/* <Button
                  onPress={() => setQueryTipografiya(false)}
                  title="Отменить"
                /> */}
              <BtnStyle
                title="Отменить"
                style={{ width: state.wDisplay * 0.4 }}
                onPress={() => setQueryTipografiya(false)}
              />
            </View>
          </>
        )}
      </View>
    );
  }
});

const styles = StyleSheet.create({
  containerModalPrint: {
    width: '100%',
    // height:
    //   state_aggregation.type_aggretion === 'serialization'
    //     ? state.hDisplay * 0.4
    //     : state.hDisplay * 0.6,
    justifyContent: 'space-between',
    zIndex: 199,
    paddingLeft: 5,
    paddingRight: 5,
    gap: state.hDisplay * 0.02,
  },
  containerInfo: {
    position: 'absolute',
    top: 30,
    gap: 1,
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
