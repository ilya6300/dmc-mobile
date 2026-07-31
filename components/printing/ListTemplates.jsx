import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { MyText } from '../UI/MyText';
import async_state from '../service/state/async_state';
import { blackBack, mastBlue, whiteBack } from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import { observer } from 'mobx-react-lite';
import state_template from '../service/state/state_template';
import PublicCss from '../../style/PublicCss';
import { InputText_v1 } from '../UI/input/InputText_v1';
import state_printing from '../service/state/state_printing';

const ListTemplates = observer(props => {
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
      paddingBottom: 5,
      paddingTop: 5,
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

  const [templatePrinter, setTemplatePrinter] = useState(null);

  const [listTemplatesFlag, setListTemplatesFlag] = useState(false);
  const [templateFilterValue, setTemplateFilterValue] = useState('');
  const [listTemplatesOriginal, setListTemplatesOriginal] = useState([]);
  const [listTemplates, setListTemplates] = useState([]);

  const filterListTemplates = e => {
    setTemplateFilterValue(e);
    if (e.length > 1) {
      setListTemplates(
        listTemplatesOriginal.filter(t =>
          t.name.toLowerCase().includes(e.toLowerCase()),
        ),
      );
      return;
    }
    setListTemplates(listTemplatesOriginal); // Возвращаем исходный список, если строка слишком короткая
  };

  const getListTemplate = async () => {
    const res = await apiRequest.getPrintTemplatesList();
    if (res) {
      setListTemplatesOriginal(res);
      setListTemplates(res);
    }
  };

  const changeVisibleListTemplates = () => {
    state_printing.setParameters('listPrintersFlag', false);
    state_template.setParameters(
      'flag_visible_list_templates',
      !state_template.flag_visible_list_templates,
    );
  };

  useLayoutEffect(() => {
    getListTemplate();
    const asyncTemplate = JSON.parse(async_state.template_reprinting);
    if (asyncTemplate?.name === null && !state_printing.listPrintersFlag) {
      return state_template.setParameters('flag_visible_list_templates', true);
    }
    setTemplatePrinter(asyncTemplate);
  }, []);

  useEffect(() => {
    if (templatePrinter === null) return;

    state_template.selectedTemplate(templatePrinter);
    state_template.setParameters('flag_visible_list_templates', false);
  }, [props.lang, templatePrinter]);

  if (async_state.printer_reprinting === '{"name":null}') return;
  return (
    <View style={PublicCss.styles.w100}>
      <View>
        {async_state.template_reprinting === '{"name":null}' ? (
          <MyText
            style={styles.namePrinter}
            onPress={changeVisibleListTemplates}
          >
            Выберите шаблон
          </MyText>
        ) : (
          <View style={styles.namePrintingContainer}>
            <MyText
              style={styles.namePrinter}
              onPress={changeVisibleListTemplates}
            >
              Шаблон:
              {JSON.parse(async_state.template_reprinting).name}
            </MyText>
          </View>
        )}
      </View>
      {state_template.flag_visible_list_templates ? (
        <ScrollView style={styles.listPrintersContainer}>
          <InputText_v1
            defaultValue={templateFilterValue}
            onChangeText={filterListTemplates}
            placeholder="Введите название шаблона"
          />
          {listTemplates.map(t => (
            <Pressable
              onPress={() => setTemplatePrinter(t)}
              style={styles.listPrinterComponent}
              key={t.id}
            >
              <MyText
                style={[
                  styles.listPrinterComponentMyText,
                  styles.listPrinterComponentMyTextName,
                ]}
              >
                {t.name}
              </MyText>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <></>
      )}
    </View>
  );
});

export default ListTemplates;
