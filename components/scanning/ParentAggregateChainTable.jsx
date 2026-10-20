import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import { error, tasksGreen } from '../../style/var_style';

const TABLE_MIN_WIDTH = 520;
const H_SCROLL_THRESHOLD = 380;

export const formatParentChainWeight = weight => {
  if (weight === null || weight === undefined) {
    return '—';
  }
  const formatted = Number(weight / 1000)
    .toLocaleString('ru-RU', {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    })
    .replace(',', '.');
  return formatted;
};

export const formatParentChainNumberInTask = value =>
  value === null || value === undefined ? '—' : String(value);

export const getParentChainStatusColor = statusCode => {
  if (statusCode >= 30 && statusCode !== 50) {
    return tasksGreen;
  }
  if (statusCode === 50 || statusCode === 70 || statusCode === 75) {
    return error;
  }
  return undefined;
};

const BASE_COLUMNS = [
  { key: 'level', label: 'Ур.', flex: 0.7 },
  { key: 'code', label: 'Код', flex: 2.2 },
  { key: 'number', label: 'nbr_in_tsk', flex: 1 },
  { key: 'weight', label: 'Вес', flex: 1 },
  { key: 'status', label: 'Статус', flex: 1.5 },
];

const getColumns = showWeight =>
  showWeight
    ? BASE_COLUMNS
    : BASE_COLUMNS.filter(col => col.key !== 'weight');

const ChainTableContent = ({
  rows,
  textColor,
  headerColor,
  minWidth,
  showWeight,
}) => {
  const columns = getColumns(showWeight);
  return (
  <View style={[styles.table, minWidth ? { minWidth } : null]}>
    <View style={styles.headerRow}>
      {columns.map(col => (
        <View key={col.key} style={[styles.cell, { flex: col.flex }]}>
          <MyText style={[styles.headerText, { color: headerColor }]}>
            {col.label}
          </MyText>
        </View>
      ))}
    </View>
    {rows.map((row, index) => {
      const statusColor = getParentChainStatusColor(row.statusCode);
      return (
        <View
          key={`${row.code}-${index}`}
          style={[
            styles.dataRow,
            {
              borderTopColor: !async_state.black_theme
                ? '#e0e0e0'
                : '#444444',
            },
          ]}
        >
          {columns.map(col => {
            if (col.key === 'level') {
              return (
                <View key={col.key} style={[styles.cell, { flex: col.flex }]}>
                  <MyText style={{ color: textColor }}>
                    {String(row.level)}
                  </MyText>
                </View>
              );
            }
            if (col.key === 'code') {
              return (
                <View key={col.key} style={[styles.cell, { flex: col.flex }]}>
                  <Text
                    style={[styles.codeText, { color: textColor }]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {row.code}
                  </Text>
                </View>
              );
            }
            if (col.key === 'number') {
              return (
                <View key={col.key} style={[styles.cell, { flex: col.flex }]}>
                  <MyText style={{ color: textColor }}>
                    {formatParentChainNumberInTask(row.number_in_task)}
                  </MyText>
                </View>
              );
            }
            if (col.key === 'weight') {
              return (
                <View key={col.key} style={[styles.cell, { flex: col.flex }]}>
                  <MyText style={{ color: textColor }}>
                    {formatParentChainWeight(row.weight)}
                  </MyText>
                </View>
              );
            }
            return (
              <View key={col.key} style={[styles.cell, { flex: col.flex }]}>
                <Text
                  style={[
                    styles.statusText,
                    statusColor ? { color: statusColor } : { color: textColor },
                  ]}
                  numberOfLines={2}
                >
                  {row.status}
                </Text>
              </View>
            );
          })}
        </View>
      );
    })}
  </View>
  );
};

export const isWeightMeasureUnit = unit =>
  Boolean(unit) && unit !== 'U';

export const ParentAggregateChainTable = observer(({ rows, showWeight }) => {
  if (!rows?.length) {
    return null;
  }

  const textColor = !async_state.black_theme ? 'black' : 'white';
  const headerColor = !async_state.black_theme ? '#333333' : '#cccccc';
  const useHorizontalScroll = state.wDisplay < H_SCROLL_THRESHOLD;
  const weightColumnVisible = showWeight === true;

  const content = (
    <ChainTableContent
      rows={rows}
      textColor={textColor}
      headerColor={headerColor}
      minWidth={useHorizontalScroll ? TABLE_MIN_WIDTH : undefined}
      showWeight={weightColumnVisible}
    />
  );

  return (
    <View style={styles.wrapper}>
      {useHorizontalScroll ? (
        <ScrollView horizontal showsHorizontalScrollIndicator>
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 9,
    width: '100%',
  },
  table: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingBottom: 4,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  cell: {
    paddingRight: 4,
  },
  headerText: {
    fontWeight: '700',
    fontSize: 12,
  },
  codeText: {
    fontSize: 12,
  },
  statusText: {
    fontSize: 12,
  },
});
