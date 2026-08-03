import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { tasksGreen, error, mastBlue65, my_lite_grey } from '../../../../../style/var_style';

export const SummaryCard = ({
  taskid,
  runStatus,
  runStatusLabel,
  summary,
  totalDurationMs,
}) => {
  const progress = summary.progressPercent ?? 0;
  const progressWidth = progress;

  const statusColor =
    runStatus === 'running' || runStatus === 'loading'
      ? mastBlue65
      : runStatus === 'failed' || summary.fail > 0
      ? error
      : tasksGreen;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Автотест</Text>
      <View style={styles.row}>
        <Text style={styles.label}>Task:</Text>
        <Text style={styles.value}>{taskid || '—'}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Статус:</Text>
        <Text style={[styles.value, { color: statusColor }]}>
          {runStatusLabel || runStatus}
        </Text>
      </View>
      <View style={styles.statsRow}>
        <Text style={styles.stat}>Всего: {summary.total}</Text>
        <Text style={[styles.stat, styles.pass]}>✔ {summary.pass}</Text>
        <Text style={[styles.stat, styles.fail]}>✖ {summary.fail}</Text>
        {summary.skip > 0 ? (
          <Text style={[styles.stat, styles.skip]}>○ {summary.skip}</Text>
        ) : null}
        {summary.pending > 0 ? (
          <Text style={styles.stat}>⏳ {summary.pending}</Text>
        ) : null}
      </View>
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${progressWidth}%`, backgroundColor: statusColor },
          ]}
        />
        <Text style={styles.progressText}>{progress}% успешных</Text>
      </View>
      {totalDurationMs > 0 ? (
        <Text style={styles.duration}>
          Общее время: {(totalDurationMs / 1000).toFixed(1)} s
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  title: {
    fontWeight: '700',
    fontSize: 15,
    marginBottom: 6,
    color: '#111',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 2,
  },
  label: {
    fontSize: 12,
    color: '#666',
    width: 52,
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111',
    flex: 1,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
    marginBottom: 8,
  },
  stat: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  pass: {
    color: tasksGreen,
  },
  fail: {
    color: error,
  },
  skip: {
    color: my_lite_grey,
  },
  progressTrack: {
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  progressFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 5,
  },
  progressText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#222',
    zIndex: 1,
  },
  duration: {
    marginTop: 6,
    fontSize: 11,
    color: '#555',
  },
});
