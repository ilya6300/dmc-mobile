import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { tasksGreen, error } from '../../../../../style/var_style';

export const CounterTable = ({ table }) => {
  if (!table) {
    return null;
  }

  const mismatchLabel = !table.allMatch
    ? table.uiMatch && !table.dbMatch
      ? '❌ DB отличается'
      : !table.uiMatch && table.dbMatch
      ? '❌ UI отличается'
      : '❌ UI и DB отличаются'
    : '✔ Совпадает';

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{table.title}</Text>
      <View style={styles.headerRow}>
        <Text style={styles.headerCell} />
        <Text style={styles.headerCell}>Expected</Text>
        <Text style={styles.headerCell}>UI</Text>
        <Text style={styles.headerCell}>DB</Text>
      </View>
      <View style={styles.dataRow}>
        <Text style={styles.labelCell}>Count</Text>
        <Text style={styles.dataCell}>{table.expected}</Text>
        <Text
          style={[
            styles.dataCell,
            table.uiMatch ? styles.match : styles.mismatch,
          ]}
        >
          {table.ui}
        </Text>
        <Text
          style={[
            styles.dataCell,
            table.dbMatch ? styles.match : styles.mismatch,
          ]}
        >
          {table.db}
        </Text>
      </View>
      <Text
        style={[
          styles.verdict,
          table.allMatch ? styles.verdictPass : styles.verdictFail,
        ]}
      >
        {mismatchLabel}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 6,
    padding: 8,
    backgroundColor: '#fafafa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  title: {
    fontSize: 11,
    fontWeight: '700',
    color: '#333',
    marginBottom: 6,
  },
  headerRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  headerCell: {
    flex: 1,
    fontSize: 10,
    fontWeight: '700',
    color: '#666',
    textAlign: 'center',
  },
  dataRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  labelCell: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  dataCell: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 4,
    borderRadius: 4,
  },
  match: {
    backgroundColor: '#e8f5e9',
    color: tasksGreen,
  },
  mismatch: {
    backgroundColor: '#fdecea',
    color: error,
  },
  verdict: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  verdictPass: {
    color: tasksGreen,
  },
  verdictFail: {
    color: error,
  },
});
