import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { tasksGreen, error, mastBlue65, my_lite_grey } from '../../../../../style/var_style';
import { CounterTable } from './CounterTable';
import { ErrorDetailCard } from './ErrorDetailCard';
import {
  formatDuration,
  getCounterTableForStep,
  getStepReason,
} from '../utils/stepPresentation';

const STATUS_BORDER = {
  pass: tasksGreen,
  fail: error,
  skip: my_lite_grey,
  pending: '#9e9e9e',
  running: mastBlue65,
};

const STATUS_ICON = {
  pass: '✔',
  fail: '✖',
  skip: '○',
  pending: '…',
  running: '⏳',
};

const STATUS_LABEL = {
  pass: 'PASS',
  fail: 'FAIL',
  skip: 'SKIP',
  pending: 'PENDING',
  running: 'RUNNING',
};

export const TestCard = ({ step, onCopyError }) => {
  const borderColor = STATUS_BORDER[step.status] || STATUS_BORDER.pending;
  const counterTable = getCounterTableForStep(step);
  const isAggregateStep =
    step.stepName.includes('Агрегат') && step.stepName.includes('завершение');
  const showError = step.status === 'fail';
  const isSkip = step.status === 'skip';

  return (
    <View
      style={[
        styles.card,
        { borderLeftColor: borderColor },
        isSkip && styles.cardSkip,
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.icon, isSkip && styles.iconSkip]}>
          {STATUS_ICON[step.status] || '…'}
        </Text>
        <View style={styles.headerContent}>
          <Text style={[styles.name, isSkip && styles.nameSkip]}>
            {step.stepName}
          </Text>
          <View style={styles.metaRow}>
            <Text
              style={[
                styles.statusBadge,
                { color: borderColor },
              ]}
            >
              {STATUS_LABEL[step.status] || 'PENDING'}
            </Text>
            {step.durationMs ? (
              <Text style={styles.duration}>{formatDuration(step.durationMs)}</Text>
            ) : null}
          </View>
        </View>
      </View>

      {counterTable ? (
        <CounterTable table={counterTable} />
      ) : isAggregateStep && step.status === 'pass' ? (
        <View style={styles.aggregateOk}>
          <Text style={styles.aggregateOkText}>✔ Агрегат успешно собран</Text>
          <Text style={styles.aggregateDetail} numberOfLines={3}>
            {step.message}
          </Text>
        </View>
      ) : (
        <Text
          style={[styles.description, isSkip && styles.descriptionSkip]}
          numberOfLines={3}
        >
          {getStepReason(step)}
        </Text>
      )}

      {showError ? (
        <ErrorDetailCard step={step} onCopy={onCopyError} />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  cardSkip: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ddd',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  icon: {
    fontSize: 16,
    width: 24,
    fontWeight: '700',
  },
  iconSkip: {
    color: my_lite_grey,
  },
  headerContent: {
    flex: 1,
  },
  name: {
    fontWeight: '700',
    fontSize: 13,
    color: '#111',
  },
  nameSkip: {
    color: my_lite_grey,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: '800',
  },
  duration: {
    fontSize: 10,
    color: '#777',
  },
  description: {
    fontSize: 11,
    color: '#444',
    marginTop: 6,
    lineHeight: 15,
  },
  descriptionSkip: {
    color: my_lite_grey,
  },
  aggregateOk: {
    marginTop: 6,
    padding: 6,
    backgroundColor: '#e8f5e9',
    borderRadius: 6,
  },
  aggregateOkText: {
    fontSize: 12,
    fontWeight: '700',
    color: tasksGreen,
  },
  aggregateDetail: {
    fontSize: 10,
    color: '#333',
    marginTop: 2,
  },
});
