import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  TextInput,
  Image,
} from 'react-native';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import async_state from '../service/state/async_state';
import { blackBack, mastBlue, whiteBack } from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import { MyText } from '../UI/MyText';
import state_aggregation from '../service/state/state_aggregation';
import state_template from '../service/state/state_template';
import { observer } from 'mobx-react-lite';
import iconRefresh from '../images/refresh.png';
import PublicCss from '../../style/PublicCss';
import state_printing from '../service/state/state_printing';
import state from '../service/state/state';

export const ListTemplatesFree = observer(props => {
  const styles = StyleSheet.create({
    listPrintersContainer: {
      width: '100%',
      top: 10,
      zIndex: 90,
      backgroundColor: async_state.black_theme ? blackBack : whiteBack,
      marginBottom: 50,
      height: props.height,
    },
    listPrinters: {
      // position: 'absolute',
      width: '100%',
      // height: state.hDisplay * 0.5,
    },
    searchName: {
      width: '100%',
      // height: '10%',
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
      paddingBottom: 4,
      paddingTop: 4,
      fontSize: 17,
    },
    listPrinterComponentMyText: {
      color: whiteBack,
    },
    namePrinter: {
      fontSize: 16,
      color: mastBlue,
      width: '100%',
    },
    namePrintingContainer: {
      flexDirection: 'row',
      flexWrap: 'nowrap',
      justifyContent: 'space-between',
    },
    input: {
      borderBottomColor: mastBlue,
      borderBottomWidth: 1,
      borderStyle: 'solid',
      width: '70%',
    },
    btnRefresh: {
      width: 25,
      height: 25,
    },
  });

  const changeVisibleList = () => {
    state_printing.setParameters('listPrintersFlag', false);
    state_template.setParameters(
      'flag_visible_list_templates',
      !state_template.flag_visible_list_templates,
    );
  };

  const selectedPrinter = async e => {
    state_aggregation.setParameters('template_free', e);
    await async_state.getStoreData('template_reprinting', JSON.stringify(e));
    state_template.setParameters('flag_visible_list_templates', false);
  };

  useEffect(() => {
    if (async_state.template_reprinting === '{"name":null}') {
      state_template.setParameters('flag_visible_list_templates', true);
    }
  }, []);

  useEffect(() => {
    state_template.searchFilterTemplates();
  }, [state_template.search_name]);

  const searchFilter = e => {
    state_template.setParameters('search_name', e);
  };

  return (
    <View>
      <View>
        {async_state.template_reprinting === '{"name":null}' ? (
          <MyText
            style={styles.namePrinter}
            onPress={() =>
              state_template.setParameters(
                'flag_visible_list_templates',
                !state_template.flag_visible_list_templates,
              )
            }
          >
            Выберите шаблон
          </MyText>
        ) : (
          <View style={styles.namePrintingContainer}>
            <MyText style={styles.namePrinter} onPress={changeVisibleList}>
              Выбран:
              {JSON.parse(async_state.template_reprinting).name}
            </MyText>
          </View>
        )}
      </View>
      {state_template.flag_visible_list_templates ? (
        <View style={styles.listPrintersContainer}>
          <View style={PublicCss.styles.btnContainer_sb}>
            <TextInput
              placeholder="Поиск по имени"
              style={styles.input}
              value={state_template.search_name}
              onChangeText={searchFilter}
            />
            <Pressable onPress={() => state_template.getListTemplates()}>
              <Image style={styles.btnRefresh} source={iconRefresh} />
            </Pressable>
          </View>
          <ScrollView style={styles.listPrinters}>
            {state_template.list_templates.map(p => (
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
                  {p.name}
                </MyText>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
});
