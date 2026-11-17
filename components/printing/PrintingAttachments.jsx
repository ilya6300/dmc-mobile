import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import PublicCss from '../../style/PublicCss';
import state from '../service/state/state';
import { ListPrinters } from '../agregation/ListPrinters';
import ListTemplates from './ListTemplates';
import async_state from '../service/state/async_state';
import { GrayInfo } from '../UI/GrayInfo';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import apiRequest from '../service/api/api.request';
import state_variable from '../service/state/state_variable';
import state_aggregation from '../service/state/state_aggregation';
import state_scan_code from '../service/state/state_scan_code';
import { RadioBtn_v1 } from '../UI/buttons/RadioBtn_v1';
import state_template from '../service/state/state_template';
import { observer } from 'mobx-react-lite';
import state_printing from '../service/state/state_printing';
import { tasksGreen } from '../../style/var_style';
import { useDmInfoArrayCameraOverlay } from '../scanning/useDmInfoArrayCameraOverlay';

export const PrintingAttachments = observer(() => {
  const [listPrintersFlag, setlistPrintersFlag] = useState(false);
  useLayoutEffect(() => {
    state_scan_code.setParametrs('this_lvl', false);
  }, []);

  const scanDM = async dm_id => {
    try {
      const asyncTemplate = JSON.parse(async_state.template_reprinting);
      if (asyncTemplate.name === null) {
        return state.visibleMessageServer(
          true,
          'Вы не выбрали шаблон, печать невозможна.',
        );
      }
      if (async_state.printer_reprinting === '{"name":null}') {
        return state.visibleMessageServer(
          true,
          'Вы не выбрали принтер, печать невозможна.',
        );
      }
      const selectedLang = printers.find(lang => lang.active);
      if (!selectedLang) {
        return state.visibleMessageServer(true, 'Вы не выбрали язык принтера');
      }
      const freePrinter = JSON.parse(async_state.printer_reprinting);
      const ping = await apiRequest.pingRePrinter(
        freePrinter.host,
        freePrinter.port,
        true,
      );
      if (!ping) return;
      state_aggregation.aggregationCollection.printing_date = {
        template_str: {
          template: '',
          variable: {},
        },
      };
      state_aggregation.aggregationCollection.printing_date.template_str.template =
        JSON.parse(async_state.template_reprinting).template;
      const res = await apiRequest.printingAttachments(dm_id.dm);
      if (res) {
        if (res.length === 0) {
          return state.visibleMessageServer(
            true,
            'Отсканирован агрегат без вложений',
          );
        }

        state.visibleMessageServer(
          true,
          `Отправлено на печать ${res.length} кодов \n ${res.map(
            dm => dm.dm + ', ',
          )}`,
        );

        const resTask = await state_aggregation.getInfoThisAggregate(
          res[0].taskid,
        );
        if (!resTask) return;

        for (const item of res) {
          let barcode = item.dm;
          if (item.dm_93 && item.dm_93 !== '') {
            barcode += `\u001d${item.dm_93}`;
          }
          if (item.dm_91 && item.dm_91 !== '') {
            barcode += `\u001d${item.dm_91}\u001d${item.dm_92}`;
          }

          const resVar = await state_variable.writeVariable(0, barcode);
          if (resVar) {
            state.setPrintingInProgress(true);
            await apiRequest.tsdPrinting({
              template_str: {
                template:
                  state_aggregation.aggregationCollection.printing_date
                    .template_str.template,
                variable:
                  state_aggregation.aggregationCollection.printing_date
                    .template_str.variable,
              },
              setting_printer: {
                host: freePrinter.host,
                port: freePrinter.port,
                type_printer: printers.find(p => p.active).name,
                number_labels: 1,
                printer_resolution: 300,
              },
            });
          }
        }
      } else {
        state.visibleMessageServer(
          true,
          'Вы отсканировали код, который не является 0 уровнем агрегации в базе данных. Отсканируйте, пожалуйста, агрегат нулевого уровня',
        );
      }
    } catch (e) {
      console.error(
        'Печать вложений: ошибка при сканировании кода',
        e?.message ?? e,
      );
    }
  };

  const [printers, setPrinters] = useState(
    JSON.parse(JSON.stringify(state.langues_printer)),
  );

  const setOldPrinter = e => {
    setPrinters(printer =>
      printer.map(pr => {
        pr.active = e === pr.name;
        if (e === pr.name) {
          console.log(`Печать вложений: язык принтера изменён на ${pr.name}`);
          state_template.setParameters('lang_printer_attach', pr.name);
        }

        return pr;
      }),
    );
  };

  const LanguePrinter = () => {
    return printers.map(lang => (
      <RadioBtn_v1
        value={lang.name}
        active={lang.active}
        onValueChange={() => setOldPrinter(lang.name)}
      />
    ));
  };

  const { scanFunc: attachPrintScanFunc, arrayOverlayProps: attachPrintOverlay } =
    useDmInfoArrayCameraOverlay(scanDM, tasksGreen);

  return (
    <View style={PublicCss.styles.containerAgregation}>
      <LanguePrinter />
      {printers.find(lang => lang.active) ? (
        <>
          <ListPrinters
            height={state.hDisplay * 0.45}
            listPrintersFlag={listPrintersFlag}
            setlistPrintersFlag={setlistPrintersFlag}
          />

          <ListTemplates
            height={state.hDisplay * 0.45}
            lang={printers.find(lang => lang.active)}
          />
        </>
      ) : null}

      <View style={styles.containerRe}>
        {async_state.scan_camera ? (
          <QRScan scanFunc={attachPrintScanFunc} {...attachPrintOverlay}>
            <Text style={styles.scanInfo}>
              Отсканируйте код агрегата-упаковки для печати вложений. Печать
              произойдёт автоматически
            </Text>
          </QRScan>
        ) : (
          <View>
            <BroadcastReceiverScaner scanFunc={scanDM} />
            <GrayInfo text="Отсканируйте код агрегата для повторной печати этикетки" />
          </View>
        )}
      </View>
    </View>
  );
});
const styles = StyleSheet.create({
  containerRe: {
    // flex: 1,
    gap: 30,
    width: '100%',
    height: '80%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanInfo: {
    color: 'white',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    fontSize: 22,
    marginTop: 25,
  },
});
