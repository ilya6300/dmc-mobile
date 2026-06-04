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
import state_printing from '../service/state/state_printing';
import { observer } from 'mobx-react';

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
      state_aggregation.aggregationCollection.printing_date = {
        template_str: {
          template: '',
          variable: {},
        },
      };
      state_aggregation.aggregationCollection.printing_date.template_str.template =
        JSON.parse(async_state.template_reprinting).template;
      state_printing.setParameters('template_is_update', true);
      const res = await apiRequest.printingAttachments(dm_id.dm);
      if (res) {
        const freePrinter = JSON.parse(async_state.printer_reprinting);

        let indxDM = 0;
        state.visibleMessageServer(
          true,
          `Отправлено на печать ${res.length} кодов \n ${res.map(
            dm => dm.dm + ', ',
          )}`,
        );
        const intervalPrinting = setInterval(async () => {
          let barcode = res[indxDM].dm;
          if (res[indxDM].dm_93 && res[indxDM].dm_93 !== '') {
            barcode += `${res[indxDM].dm_93}`;
          }
          if (res[indxDM].dm_91 && res[indxDM].dm_91 !== '') {
            barcode += `${res[indxDM].dm_91}${res[indxDM].dm_92}`;
          }
          const resTask = await state_aggregation.getInfoThisAggregate(
            res[0].taskid,
          );
          if (resTask) {
            const resVar = await state_variable.writeVariable(0, barcode);
            // return clearInterval(intervalPrinting);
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

              if (indxDM + 1 === res.length) {
                clearInterval(intervalPrinting);
              }
            }
          }

          indxDM++;
        }, 1000);
      } else {
        state.visibleMessageServer(
          true,
          'Вы отсканировали код, который не является 0 уровнем агрегации в базе данных. Отсканируйте, пожалуйста, агрегат нулевого уровня',
        );
      }
    } catch (e) {
      console.error('scanDM', e);
    }
  };

  const [printers, setPrinters] = useState(
    JSON.parse(JSON.stringify(state.langues_printer)),
  );

  const setOldPrinter = e => {
    setPrinters(printer =>
      printer.map(pr => {
        pr.active = e === pr.name;
        state_template.setParameters('lang_printer_attach', pr.name);
        console.log(pr);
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
          {!state_printing.listPrintersFlag ? (
            <ListTemplates
              height={state.hDisplay * 0.45}
              lang={printers.find(lang => lang.active)}
            />
          ) : null}
        </>
      ) : null}

      <View style={styles.containerRe}>
        {async_state.scan_camera ? (
          <QRScan scanFunc={scanDM}>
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
