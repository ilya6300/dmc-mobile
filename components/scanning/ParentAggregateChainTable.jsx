import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import async_state from '../service/state/async_state';
import state from '../service/state/state';
import { error, tasksGreen } from '../../style/var_style';

const CELL_PADDING_RIGHT = 4;

const getTableWidth = columns =>
  columns.reduce((sum, col) => sum + col.width, 0);

const cellContentWidth = col => col.width - CELL_PADDING_RIGHT;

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
  { key: 'level', label: 'Ур', flex: 0.7, width: 20 },
  { key: 'code', label: 'Код', flex: 2.2, width: 250 },
  { key: 'number', label: '№ агрегата', flex: 1, width: 100 },
  { key: 'weight', label: 'Вес', flex: 1, width: 80 },
  { key: 'status', label: 'Статус', flex: 1.5, width: 200 },
];

const getColumns = showWeight =>
  showWeight ? BASE_COLUMNS : BASE_COLUMNS.filter(col => col.key !== 'weight');

const ChainTableContent = ({
  rows,
  textColor,
  headerColor,
  tableWidth,
  showWeight,
}) => {
  const columns = getColumns(showWeight);
  return (
    <View style={[styles.table, { width: tableWidth }]}>
      <View style={styles.headerRow}>
        {columns.map(col => (
          <View key={col.key} style={[styles.cell, { width: col.width }]}>
            <MyText
              style={[
                styles.headerText,
                {
                  width: cellContentWidth(col),
                  color: headerColor,
                },
              ]}
            >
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
                  <View
                    key={col.key}
                    style={[styles.cell, { width: col.width }]}
                  >
                    <MyText
                      style={[
                        styles.cellText,
                        { width: cellContentWidth(col), color: textColor },
                      ]}
                    >
                      {String(row.level)}
                    </MyText>
                  </View>
                );
              }
              if (col.key === 'code') {
                return (
                  <View
                    key={col.key}
                    style={[styles.cell, { width: col.width }]}
                  >
                    <Text
                      style={[
                        styles.cellText,
                        {
                          width: cellContentWidth(col),
                          color: textColor,
                        },
                      ]}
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
                  <View
                    key={col.key}
                    style={[styles.cell, { width: col.width }]}
                  >
                    <MyText
                      style={[
                        styles.cellText,
                        { width: cellContentWidth(col), color: textColor },
                      ]}
                    >
                      {formatParentChainNumberInTask(row.number_in_task)}
                    </MyText>
                  </View>
                );
              }
              if (col.key === 'weight') {
                return (
                  <View
                    key={col.key}
                    style={[styles.cell, { width: col.width }]}
                  >
                    <MyText
                      style={[
                        styles.cellText,
                        { width: cellContentWidth(col), color: textColor },
                      ]}
                    >
                      {formatParentChainWeight(row.weight)}
                    </MyText>
                  </View>
                );
              }
              return (
                <View key={col.key} style={[styles.cell, { width: col.width }]}>
                  <Text
                    style={[
                      styles.cellText,
                      {
                        width: cellContentWidth(col),
                        color: statusColor ?? textColor,
                      },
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

export const isWeightMeasureUnit = unit => Boolean(unit) && unit !== 'U';

export const ParentAggregateChainTable = observer(({ rows, showWeight }) => {
  if (!rows?.length) {
    return null;
  }

  const textColor = !async_state.black_theme ? 'black' : 'white';
  const headerColor = !async_state.black_theme ? '#333333' : '#cccccc';
  const weightColumnVisible = showWeight === true;
  const columns = getColumns(weightColumnVisible);
  const tableWidth = getTableWidth(columns);
  const useHorizontalScroll = tableWidth > state.wDisplay;

  const content = (
    <ChainTableContent
      rows={rows}
      textColor={textColor}
      headerColor={headerColor}
      tableWidth={tableWidth}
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
    flexGrow: 0,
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
    paddingRight: CELL_PADDING_RIGHT,
  },
  headerText: {
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 12,
  },
  cellText: {
    textAlign: 'center',
    fontSize: 12,
  },
});
