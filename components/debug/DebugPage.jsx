import {Pressable, Text, View} from 'react-native';
import React from 'react';
import PublicCss from '../../style/PublicCss';
import {ListDebug} from './ListDebug';
import {ExportTxt} from '../service/service_components/ExportTxt';

export const DebugPage = () => {
  return (
    <View style={PublicCss.styles.listContainer}>
      <ExportTxt text="Сохранить в .txt" />
      <ListDebug />
    </View>
  );
};
