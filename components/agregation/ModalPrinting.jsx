import { View, StyleSheet, ScrollView } from 'react-native';
import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import async_state from '../service/state/async_state';
import { MyText } from '../UI/MyText';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import state_scan_code from '../service/state/state_scan_code';
import PublicCss from '../../style/PublicCss';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import state_printing from '../service/state/state_printing';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';

export const ModalPrinting = observer(({ completePrinting, lvl, verifyMode }) => {
  const [queryTipografiya, setQueryTipografiya] = useState(false);
  const [scanAggr, setScanAggr] = useState('');

  const completePrintingYes = async () => {
    await completePrinting(scanAggr, lvl);
  };

  const rePrinting = () => {
    state_printing.setParameters('template_is_update', true);
    state_aggregation.printCodeAggregation(lvl);
  };

  const sliceTemplateText = () => {
    if (
      !state_aggregation.aggregationCollection.printing_date?.template_str
        ?.template
    )
      return '';

    // Ограничиваем до 4 переносов (максимум 5 строк)
    const lines =
      state_aggregation.aggregationCollection.printing_date?.template_str?.template.split(
        '\n',
      );
    let result = lines.slice(0, 5).join('\n');

    // Если строк больше 5 или символов больше 50 — обрезаем и добавляем троеточие
    if (lines.length > 5 || result.length > 70) {
      return result.slice(0, 70) + '...';
    }

    return result;
  };

  const scanFuncTipografiya = async aggr_id => {
    try {
      setScanAggr(aggr_id);
      if (
        state_scan_code.type_tipografiya[lvl]?.type_code === '' ||
        !state_scan_code.type_tipografiya[lvl]?.type_code
      ) {
        setQueryTipografiya(true);
      } else {
        await completePrinting(aggr_id);
      }
    } catch (e) {
      console.error('Ошибка при сканирование типографского кода', e);
    }
  };

  const CompleteInfo = observer(() => {
    return (
      <View style={[PublicCss.styles.flex1, styles.modalPrintContent]}>
        <ScrollView
          style={styles.modalPrintScroll}
          contentContainerStyle={styles.modalPrintScrollContent}
          keyboardShouldPersistTaps="handled"
        >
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
            Шаблон печати: {sliceTemplateText()}
          </MyText>
          <MyText style={styles.infoText}>
            Этикетка агрегата отправлена на печать. Проверьте, пожалуйста,
            принтер и отсканируйте, подтвердив, что этикетка успешно распечатана.
          </MyText>
        </ScrollView>
        <BtnStyle
          onPress={rePrinting}
          title="Распечатать"
          style={{ width: state.wDisplay * 0.6, alignSelf: 'center' }}
        />
      </View>
    );
  });

  const CompleteInfoExistingAggregate = observer(() => {
    return (
      <View style={styles.containerModalPrint}>
        <MyText style={styles.infoTextHeader}>
          Контрольное окно проверки агрегата
        </MyText>
        <MyText style={styles.infoText}>
          Отсканируйте код агрегата. Если кода ещё нет в базе, он будет
          добавлен при сборке.
        </MyText>
      </View>
    );
  });

  if (verifyMode === 'existing') {
    return (
      <View style={PublicCss.styles.flex1}>
        <BackHandlerComponent />
        {async_state.scan_camera ? (
          <QRScan
            aggregat_check_print
            forceSingleScan={async_state.array_scan_camera}
            scanFunc={completePrinting}
          >
            <CompleteInfoExistingAggregate />
          </QRScan>
        ) : (
          <>
            <BroadcastReceiverScaner
              aggregat_check_print={true}
              scanFunc={completePrinting}
            />
            <CompleteInfoExistingAggregate />
          </>
        )}
      </View>
    );
  }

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
      <View style={PublicCss.styles.flex1}>
        <BackHandlerComponent />
        {async_state.scan_camera ? (
          <QRScan
            aggregat_check_print
            forceSingleScan={async_state.array_scan_camera}
            scanFunc={completePrinting}
          >
            <CompleteInfo />
          </QRScan>
        ) : (
          <>
            <BroadcastReceiverScaner
              aggregat_check_print={true}
              scanFunc={completePrinting}
            />
            <CompleteInfo />
          </>
        )}
      </View>
    );
  }

  if (async_state.aggr_tipografiya && !queryTipografiya) {
    return (
      <View style={styles.containerModalPrint}>
        <BackHandlerComponent />
        {async_state.scan_camera ? (
          <QRScan
            aggregat_check_print
            forceSingleScan={async_state.array_scan_camera}
            scanFunc={scanFuncTipografiya}
          >
            <CompleteInfoTipografiya />
          </QRScan>
        ) : (
          <View style={styles.containerModalPrint}>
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
        <BackHandlerComponent />
        {async_state.scan_camera ? (
          <QRScan
            aggregat_check_print
            forceSingleScan={async_state.array_scan_camera}
            scanFunc={scanFuncTipografiya}
          >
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
              <BtnStyle
                title="Подтвердить"
                style={{ width: state.wDisplay * 0.4 }}
                onPress={completePrintingYes}
              />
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
              <BtnStyle
                title="Подтвердить"
                style={{ width: state.wDisplay * 0.4 }}
                onPress={completePrintingYes}
              />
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
  modalPrintContent: {
    justifyContent: 'space-between',
  },
  modalPrintScroll: {
    flex: 1,
    flexShrink: 1,
    width: '100%',
  },
  modalPrintScrollContent: {
    gap: state.hDisplay * 0.008,
    paddingBottom: 4,
  },
  containerModalPrint: {
    width: '100%',
    justifyContent: 'center',
    zIndex: 199,
    minHeight: state.hDisplay * 0.7,
    paddingLeft: 2,
    paddingRight: 2,
    gap: state.hDisplay * 0.01,
  },
  containerInfo: {
    position: 'absolute',
    top: 30,
    gap: 1,
    display: 'flex',
    // justifyContent: 'space-around',
    // height: '100%',
    // height: state.hDisplay * 0.9
  },
  imgPrinting: {
    // width: 120,
    // height: 130,
    // opacity: 0.3,
    // left: '100%',
  },
  infoTextHeader: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    borderRadius: 8,
    fontSize: 22,
  },
  infoText: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    borderRadius: 8,
    fontSize: 15,
  },
  imgPrintContainer: {
    // display: 'flex',
    // justifyContent: 'space-around',
    // flexDirection: 'row',
    // left: 0,
  },
});
