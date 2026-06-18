import {View} from 'react-native';
import React from 'react';
import PublicCss from '../../style/PublicCss';
import {ListDebug} from './ListDebug';
// import {ExportTxt} from '../service/service_components/ExportTxt';
import {MyText} from '../UI/MyText';

export const DebugPage = () => {
  return (
    <View style={PublicCss.styles.containerAgregationTop}>
      <MyText>Файл с логами записывается автоматически, путь записи:</MyText>
      <MyText>/ваше устройство/download/dmc/log_ver_[уникальный внутренний идентификатор]_1.4.[версия]</MyText>
      <ListDebug />
    </View>
  );
};
