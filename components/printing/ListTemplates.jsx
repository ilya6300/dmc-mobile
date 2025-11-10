import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import { MyText } from '../UI/MyText';
import async_state from '../service/state/async_state';
import { blackBack, mastBlue, whiteBack } from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import { observer } from 'mobx-react-lite';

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

  const [listTemplatesFlag, setListTemplatesFlag] = useState(false);
  const [listTemplates, setListTemplates] = useState([]);

  const getListTemplate = async () => {
    const res = await apiRequest.getPrintTemplatesList();
    if (res) {
      setListTemplates(res);
    }
    // const templateStateID = res.find(
    //   p => p.id === JSON.parse(async_state.template_reprinting).id,
    // );
    // if (!templateStateID) {
    //   await async_state.getStoreData(
    //     'template_reprinting',
    //     JSON.stringify({ name: null }),
    //   );
    //   setListTemplatesFlag(true);
    // }
  };

  useLayoutEffect(() => {
    getListTemplate();
    const asyncTemplate = JSON.parse(async_state.template_reprinting);
    console.log(asyncTemplate);
    if (asyncTemplate.name === null) {
      setListTemplatesFlag(true);
    }
  }, []);

  const selectedTemplate = async t => {
    console.log(t, async_state.template_reprinting);
    let dateTemplate = JSON.parse(async_state.template_reprinting);
    if (t.template.includes('labeleditor_')) {
      const templateID = t.template.replace(/labeleditor_/, '');
      console.log('labeleditor_', templateID);
      const res = await apiRequest.getPrintTemplates(templateID);
      if (res) {
        dateTemplate = { ...dateTemplate, template: res, name: t.name };
        console.log(res);
      }
    } else {
      dateTemplate = { ...dateTemplate, template: t.template, name: t.name };
    }
   
    await async_state.getStoreData(
      'template_reprinting',
      JSON.stringify(dateTemplate),
    );
    console.log(JSON.stringify(dateTemplate));
    setListTemplatesFlag(false);
  };

  if (async_state.printer_reprinting === '{"name":null}') return;
  return (
    <View>
      <View>
        {async_state.template_reprinting === '{"name":null}' ? (
          <MyText
            style={styles.namePrinter}
            onPress={() => setListTemplatesFlag(!listTemplatesFlag)}
          >
            Выберите шаблон
          </MyText>
        ) : (
          <View style={styles.namePrintingContainer}>
            <MyText
              style={styles.namePrinter}
              onPress={() => setListTemplatesFlag(!listTemplatesFlag)}
            >
              Шаблон:
              {JSON.parse(async_state.template_reprinting).name}
            </MyText>
          </View>
        )}
      </View>
      {listTemplatesFlag ? (
        <ScrollView style={styles.listPrintersContainer}>
          {listTemplates.map(t => (
            <Pressable
              onPress={() => selectedTemplate(t)}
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
