import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import autoTestStore from '../store/autoTestStore';
import reportManager from '../engine/reportManager';
import autoTestRunner from '../runner/autoTestRunner';
import { TEST_CASE_OPTIONS } from '../utils/constants';
import { error, tasksGreen, mastBlue65, whiteBack } from '../../../../style/var_style';
import { SummaryCard } from './components/SummaryCard';
import { CollapsibleSection } from './components/CollapsibleSection';
import { TestCard } from './components/TestCard';
import {
  buildReportText,
  computeStepsSummary,
  groupStepsByTestCase,
} from './utils/stepPresentation';
import { copyText } from './utils/copyText';

const statusLabels = {
  idle: 'Ожидание',
  loading: 'Загрузка',
  running: 'Выполнение',
  completed: 'Завершено',
  failed: 'Ошибка',
  stopped: 'Остановлено',
};

const FILTER_ALL = 'all';
const FILTER_FAIL = 'fail';
const FILTER_PASS = 'pass';

const SETTINGS_SCROLL_MAX_HEIGHT = Math.min(
  Dimensions.get('window').height * 0.38,
  360,
);

const REPORT_SCROLL_MAX_HEIGHT = Math.min(
  Dimensions.get('window').height * 1.1,
  1040,
);

const testCaseLabels = Object.fromEntries(
  TEST_CASE_OPTIONS.map(option => [option.id, option.label]),
);

export const AutoTestOverlay = observer(() => {
  const [expanded, setExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(FILTER_ALL);
  const [hidePass, setHidePass] = useState(false);

  const enabledTestCount = useMemo(
    () => autoTestStore.getEnabledTestCaseIds().length,
    [autoTestStore.enabledTestCases],
  );

  const stepsSummary = useMemo(
    () => computeStepsSummary(reportManager.steps),
    [reportManager.steps],
  );

  const totalDurationMs = useMemo(() => {
    return reportManager.steps.reduce(
      (sum, step) => sum + (step.durationMs || 0),
      0,
    );
  }, [reportManager.steps]);

  const filteredGroups = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const groups = groupStepsByTestCase(reportManager.steps, testCaseLabels);

    return groups
      .map(group => {
        const steps = group.steps.filter(step => {
          if (hidePass && step.status === 'pass') {
            return false;
          }
          if (statusFilter === FILTER_FAIL && step.status !== 'fail') {
            return false;
          }
          if (statusFilter === FILTER_PASS && step.status !== 'pass') {
            return false;
          }
          if (query) {
            const haystack = `${step.stepName} ${step.message || ''}`.toLowerCase();
            return haystack.includes(query);
          }
          return true;
        });
        return { ...group, steps };
      })
      .filter(group => group.steps.length > 0);
  }, [reportManager.steps, searchQuery, statusFilter, hidePass]);

  useEffect(() => {
    if (
      autoTestStore.runStatus === 'running' ||
      autoTestStore.runStatus === 'loading'
    ) {
      setExpanded(false);
    }
  }, [autoTestStore.runStatus]);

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

  const handleCopyError = step => {
    const text = [
      step.stepName,
      step.message,
      step.errorDetail,
    ]
      .filter(Boolean)
      .join('\n');
    copyText(text);
  };

  const handleCopyReport = () => {
    const text = buildReportText(
      reportManager.steps,
      stepsSummary,
      autoTestStore.config.taskid,
      statusLabels[autoTestStore.runStatus] || autoTestStore.runStatus,
    );
    copyText(text);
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
      <View
        style={[styles.panel, !expanded && styles.panelCollapsed]}
        pointerEvents="box-none"
      >
        <View style={styles.header} pointerEvents="auto">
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
              onPress={() => {
                if (autoTestStore.showSettings) {
                  autoTestStore.setShowSettings(false);
                } else {
                  setExpanded(true);
                  autoTestStore.setShowSettings(true);
                }
              }}
            >
              <Text style={styles.headerBtnText}>
                {autoTestStore.showSettings ? '←' : '⚙'}
              </Text>
            </TouchableOpacity>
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
          <View pointerEvents="auto">
            {autoTestStore.showSettings ? (
              <View style={styles.settingsBody}>
                <Text style={styles.settingsTitle}>Настройки автотестов</Text>
                <ScrollView
                  style={styles.settingsScroll}
                  contentContainerStyle={styles.scrollContent}
                >
                  {TEST_CASE_OPTIONS.map(option => (
                    <TouchableOpacity
                      key={option.id}
                      style={styles.checkboxRow}
                      disabled={!option.implemented}
                      onPress={() => {
                        if (!option.implemented) {
                          return;
                        }
                        autoTestStore.setTestCaseEnabled(
                          option.id,
                          !autoTestStore.enabledTestCases[option.id],
                        );
                      }}
                    >
                      <Text
                        style={[
                          styles.checkboxMark,
                          autoTestStore.enabledTestCases[option.id] &&
                            styles.checkboxMarkActive,
                          !option.implemented && styles.checkboxDisabled,
                        ]}
                      >
                        {autoTestStore.enabledTestCases[option.id] ? '✓' : ' '}
                      </Text>
                      <Text
                        style={[
                          styles.checkboxLabel,
                          !option.implemented && styles.checkboxDisabled,
                        ]}
                      >
                        {option.label}
                        {!option.implemented ? ' (не реализовано)' : ''}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            ) : (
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
                      enabledTestCount === 0 ||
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

                <View style={styles.toolbar}>
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Поиск по шагам"
                    placeholderTextColor="#999"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                  <View style={styles.filterRow}>
                    {[
                      { id: FILTER_ALL, label: 'Все' },
                      { id: FILTER_FAIL, label: 'Ошибки' },
                      { id: FILTER_PASS, label: 'Успешные' },
                    ].map(filter => (
                      <TouchableOpacity
                        key={filter.id}
                        style={[
                          styles.filterBtn,
                          statusFilter === filter.id && styles.filterBtnActive,
                        ]}
                        onPress={() => setStatusFilter(filter.id)}
                      >
                        <Text
                          style={[
                            styles.filterBtnText,
                            statusFilter === filter.id &&
                              styles.filterBtnTextActive,
                          ]}
                        >
                          {filter.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                    <TouchableOpacity
                      style={[
                        styles.filterBtn,
                        hidePass && styles.filterBtnActive,
                      ]}
                      onPress={() => setHidePass(!hidePass)}
                    >
                      <Text
                        style={[
                          styles.filterBtnText,
                          hidePass && styles.filterBtnTextActive,
                        ]}
                      >
                        Скрыть PASS
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.copyRow}>
                    <TouchableOpacity
                      style={styles.copyBtn}
                      onPress={handleCopyReport}
                    >
                      <Text style={styles.copyBtnText}>Скопировать отчёт</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <ScrollView
                  style={styles.scroll}
                  contentContainerStyle={styles.scrollContent}
                  nestedScrollEnabled
                >
                  <SummaryCard
                    taskid={autoTestStore.config.taskid}
                    runStatus={autoTestStore.runStatus}
                    runStatusLabel={
                      statusLabels[autoTestStore.runStatus] ||
                      autoTestStore.runStatus
                    }
                    summary={stepsSummary}
                    totalDurationMs={totalDurationMs}
                  />

                  {filteredGroups.length === 0 ? (
                    <Text style={styles.emptyText}>
                      {reportManager.steps.length
                        ? 'Нет шагов по фильтру'
                        : 'Запустите тест для отображения шагов'}
                    </Text>
                  ) : (
                    filteredGroups.map(group => {
                      const groupPass = group.steps.filter(
                        s => s.status === 'pass',
                      ).length;
                      const groupFail = group.steps.filter(
                        s => s.status === 'fail',
                      ).length;
                      const groupSkip = group.steps.filter(
                        s => s.status === 'skip',
                      ).length;
                      return (
                        <CollapsibleSection
                          key={group.testCaseId}
                          title={group.label}
                          badge={`✔ ${groupPass} ✖ ${groupFail}${
                            groupSkip > 0 ? ` ○ ${groupSkip}` : ''
                          }`}
                          defaultExpanded={groupFail > 0 || groupPass > 0}
                        >
                          {group.steps.map(step => (
                            <TestCard
                              key={step.id}
                              step={step}
                              onCopyError={handleCopyError}
                            />
                          ))}
                        </CollapsibleSection>
                      );
                    })
                  )}
                </ScrollView>
              </>
            )}
          </View>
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
    maxHeight: '92%',
    backgroundColor: whiteBack,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tasksGreen,
    overflow: 'hidden',
    elevation: 10,
  },
  panelCollapsed: {
    maxHeight: 52,
    alignSelf: 'flex-end',
    width: '70%',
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
  toolbar: {
    paddingHorizontal: 10,
    paddingBottom: 6,
    gap: 6,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 12,
    color: '#000',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  filterBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f5f5f5',
  },
  filterBtnActive: {
    backgroundColor: mastBlue65,
    borderColor: mastBlue65,
  },
  filterBtnText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#333',
  },
  filterBtnTextActive: {
    color: whiteBack,
  },
  copyRow: {
    flexDirection: 'row',
  },
  copyBtn: {
    paddingVertical: 4,
  },
  copyBtnText: {
    fontSize: 11,
    color: '#1565c0',
    fontWeight: '600',
  },
  scroll: {
    maxHeight: REPORT_SCROLL_MAX_HEIGHT,
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  emptyText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 16,
  },
  settingsBody: {
    padding: 10,
    flexShrink: 1,
  },
  settingsTitle: {
    fontWeight: '700',
    fontSize: 14,
    color: '#000',
    marginBottom: 8,
  },
  settingsScroll: {
    maxHeight: SETTINGS_SCROLL_MAX_HEIGHT,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  checkboxMark: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 4,
    textAlign: 'center',
    lineHeight: 20,
    marginRight: 10,
    color: '#000',
  },
  checkboxMarkActive: {
    backgroundColor: tasksGreen,
    borderColor: tasksGreen,
    color: whiteBack,
  },
  checkboxLabel: {
    flex: 1,
    color: '#000',
    fontSize: 13,
  },
  checkboxDisabled: {
    color: '#999',
  },
});
