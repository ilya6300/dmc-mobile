import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import autoTestStore from '../store/autoTestStore';
import reportManager from '../engine/reportManager';
import autoTestRunner from '../runner/autoTestRunner';
import { error, tasksGreen, mastBlue65, whiteBack } from '../../../../style/var_style';

const statusLabels = {
  idle: 'Ожидание',
  loading: 'Загрузка',
  running: 'Выполнение',
  completed: 'Завершено',
  failed: 'Ошибка',
  stopped: 'Остановлено',
};

export const AutoTestOverlay = observer(() => {
  const [expanded, setExpanded] = useState(true);

  const handleToggleModule = () => {
    autoTestStore.setModuleEnabled(!autoTestStore.moduleEnabled);
  };

  const handleStart = async () => {
    try {
      await autoTestRunner.run();
    } catch (e) {
      console.error(e);
    }
  };

  const handleStop = () => {
    autoTestRunner.stop();
  };

  if (!autoTestStore.moduleEnabled) {
    return (
      <TouchableOpacity
        style={styles.enableButton}
        onPress={handleToggleModule}
      >
        <Text style={styles.enableButtonText}>AT</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <View style={styles.panel}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Автотест</Text>
            <Text style={styles.headerSub}>
              taskid: {autoTestStore.config.taskid || '—'} |{' '}
              {statusLabels[autoTestStore.runStatus] || autoTestStore.runStatus}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerBtn}
              onPress={() => setExpanded(!expanded)}
            >
              <Text style={styles.headerBtnText}>{expanded ? '−' : '+'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.headerBtn, styles.headerBtnDanger]}
              onPress={handleToggleModule}
            >
              <Text style={styles.headerBtnText}>X</Text>
            </TouchableOpacity>
          </View>
        </View>

        {expanded ? (
          <>
            <View style={styles.controls}>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                placeholder="taskid"
                placeholderTextColor="#999"
                value={String(autoTestStore.config.taskid)}
                onChangeText={value => autoTestStore.setConfigTaskid(value)}
              />
              <TouchableOpacity
                style={[styles.actionBtn, styles.startBtn]}
                onPress={handleStart}
                disabled={
                  autoTestStore.runStatus === 'running' ||
                  autoTestStore.runStatus === 'loading'
                }
              >
                <Text style={styles.actionBtnText}>Start</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.stopBtn]}
                onPress={handleStop}
              >
                <Text style={styles.actionBtnText}>Stop</Text>
              </TouchableOpacity>
            </View>

            {reportManager.showErrorDetail && reportManager.selectedErrorStep ? (
              <View style={styles.body}>
                <ScrollView style={styles.scroll}>
                  <Text style={styles.errorTitle}>
                    {reportManager.selectedErrorStep.stepName}
                  </Text>
                  <Text style={styles.errorText}>
                    {reportManager.selectedErrorStep.errorDetail ||
                      reportManager.selectedErrorStep.message}
                  </Text>
                </ScrollView>
                <TouchableOpacity
                  style={styles.backBtn}
                  onPress={() => reportManager.backToSummary()}
                >
                  <Text style={styles.backBtnText}>Назад к результатам</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView style={styles.scroll}>
                {reportManager.steps.map(step => (
                  <Pressable
                    key={step.id}
                    onPress={() => {
                      if (step.status === 'fail') {
                        reportManager.toggleErrorDetail(step.id);
                      }
                    }}
                  >
                    <View style={styles.stepRow}>
                      <Text
                        style={[
                          styles.stepStatus,
                          step.status === 'pass' && styles.stepPass,
                          step.status === 'fail' && styles.stepFail,
                        ]}
                      >
                        {step.status === 'pass'
                          ? '✓'
                          : step.status === 'fail'
                          ? '✗'
                          : '…'}
                      </Text>
                      <View style={styles.stepContent}>
                        <Text style={styles.stepName}>{step.stepName}</Text>
                        <Text style={styles.stepMessage}>{step.message}</Text>
                      </View>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  enableButton: {
    position: 'absolute',
    right: 12,
    bottom: 80,
    zIndex: 9999,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tasksGreen,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  enableButtonText: {
    color: whiteBack,
    fontWeight: '700',
    fontSize: 14,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    justifyContent: 'flex-end',
    pointerEvents: 'box-none',
  },
  panel: {
    margin: 8,
    maxHeight: '55%',
    backgroundColor: whiteBack,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tasksGreen,
    overflow: 'hidden',
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: tasksGreen,
    backgroundColor: mastBlue65,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: '700',
    fontSize: 16,
    color: whiteBack,
  },
  headerSub: {
    fontSize: 12,
    color: whiteBack,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerBtn: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: tasksGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBtnDanger: {
    backgroundColor: error,
  },
  headerBtnText: {
    color: whiteBack,
    fontWeight: '700',
    fontSize: 16,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
  },
  input: {
    flex: 1,
    borderBottomWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 4,
    color: '#000',
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
  },
  startBtn: {
    backgroundColor: tasksGreen,
  },
  stopBtn: {
    backgroundColor: error,
  },
  actionBtnText: {
    color: whiteBack,
    fontWeight: '600',
  },
  body: {
    flex: 1,
  },
  scroll: {
    maxHeight: 220,
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  stepStatus: {
    width: 20,
    fontWeight: '700',
    marginTop: 2,
  },
  stepPass: {
    color: tasksGreen,
  },
  stepFail: {
    color: error,
  },
  stepContent: {
    flex: 1,
  },
  stepName: {
    fontWeight: '600',
    color: '#000',
  },
  stepMessage: {
    fontSize: 12,
    color: '#555',
    marginTop: 2,
  },
  errorTitle: {
    fontWeight: '700',
    color: error,
    marginBottom: 8,
  },
  errorText: {
    color: '#333',
    fontSize: 12,
  },
  backBtn: {
    margin: 10,
    padding: 10,
    backgroundColor: mastBlue65,
    borderRadius: 4,
    alignItems: 'center',
  },
  backBtnText: {
    color: whiteBack,
    fontWeight: '600',
  },
});
