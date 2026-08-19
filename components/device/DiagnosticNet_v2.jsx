import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { PingStatus, useICMP } from 'ping-react-native';
import { observer } from 'mobx-react-lite';
import async_state from '../service/state/async_state';
import apiRequest from '../service/api/api.request';
import state from '../service/state/state';
import PublicCss from '../../style/PublicCss';
import { MyText } from '../UI/MyText';
import { ModalUI_v1 } from '../UI/modal/ModalUI_v1';
import {
  error,
  mastBlue,
  mastYellow,
  my_lite_grey,
  tasksGreen,
} from '../../style/var_style';

const PAUSE_BEFORE_ICMP_MS = 1000;
const ICMP_COUNT = 20;
const ICMP_TIMEOUT_MS = 1000;
const ICMP_INTERVAL_MS = 1000;
const DEBOUNCE_MS = 3000;
const PACKET_SIZES = [32, 64, 128, 256, 512, 1024];

const PHASE_LABELS = {
  idle: '',
  checking_ports: 'Проверка портов…',
  pause_before_icmp: 'Подготовка к ICMP-пингу…',
  icmp_running: 'ICMP-пинг…',
  done: 'Диагностика завершена',
  stopped: 'Проверка остановлена',
};

const PHASE_COLORS = {
  checking_ports: mastBlue,
  pause_before_icmp: mastYellow,
  icmp_running: mastBlue,
  done: tasksGreen,
  stopped: error,
};

const PORT_STATUS_LABELS = {
  waiting: 'Неизмерено',
  checking: 'Проверяется…',
  ok: 'OK',
  error: 'Недоступен',
};

const PORT_CHECK_TIMEOUT_MS = 6000;

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const withPortCheckTimeout = (promise, ms = PORT_CHECK_TIMEOUT_MS) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('PORT_CHECK_TIMEOUT')),
      ms,
    );
    promise
      .then(value => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch(error => {
        clearTimeout(timer);
        reject(error);
      });
  });

const getHttpPortColor = (status, ms) => {
  if (status === 'error') return error;
  if (status === 'waiting' || status === 'checking') {
    return status === 'checking' ? mastBlue : my_lite_grey;
  }
  if (ms < 150) return tasksGreen;
  if (ms <= 300) return mastYellow;
  return error;
};

const getIcmpColor = ms => {
  if (ms < 50) return tasksGreen;
  if (ms < 200) return 'orange';
  return error;
};

const createPortDefinitions = () => [
  {
    port: async_state.port,
    func: () => apiRequest.testServer(),
  },
  {
    port: String(Number(async_state.port) + 1),
    func: () => apiRequest.codegenAggrDmcTestPort(),
  },
  {
    port: async_state.port_print_station,
    func: () => apiRequest.testBdPrintService(),
  },
];

const createInitialPorts = () =>
  createPortDefinitions().map(def => ({
    port: def.port,
    func: def.func,
    status: 'waiting',
    ms: null,
    color: my_lite_grey,
  }));

const formatDateTime = date =>
  date ? date.toLocaleString('ru-RU') : '—';

const getVerdict = (ports, listPing, diagnosticPhase) => {
  if (isDiagnosticRunning(diagnosticPhase)) {
    return {
      level: 'pending',
      text: 'Диагностика выполняется…',
      color: mastBlue,
    };
  }

  const hasPortError = ports.some(p => p.status === 'error');
  const echoPings = listPing.filter(p => p.status === PingStatus.ECHO);
  const hasTimeout = listPing.some(p => p.status !== PingStatus.ECHO);
  const hasBadIcmp = echoPings.some(p => p.ms >= 200);
  const hasSlowPort = ports.some(p => p.status === 'ok' && p.ms >= 150);
  const hasWarnIcmp = echoPings.some(p => p.ms >= 50 && p.ms < 200);

  if (hasPortError || hasTimeout || hasBadIcmp) {
    return {
      level: 'problem',
      text: 'Есть проблемы',
      color: error,
    };
  }
  if (hasSlowPort || hasWarnIcmp) {
    return {
      level: 'warning',
      text: 'Есть замечания',
      color: mastYellow,
    };
  }
  return {
    level: 'ok',
    text: 'Все сервисы доступны, сеть в норме',
    color: tasksGreen,
  };
};

const buildIcmpStats = listPing => {
  const echoPings = listPing.filter(p => p.status === PingStatus.ECHO);
  const timeouts = listPing.length - echoPings.length;
  const rtts = echoPings.map(p => p.ms);

  return {
    success: echoPings.length,
    sent: listPing.length,
    timeouts,
    min: rtts.length ? Math.min(...rtts) : null,
    max: rtts.length ? Math.max(...rtts) : null,
    avg: rtts.length
      ? Math.round(rtts.reduce((sum, value) => sum + value, 0) / rtts.length)
      : null,
    lossPercent:
      listPing.length > 0
        ? Math.round((timeouts / listPing.length) * 100)
        : 0,
  };
};

const isDiagnosticRunning = phase =>
  phase === 'checking_ports' ||
  phase === 'pause_before_icmp' ||
  phase === 'icmp_running';

export const DiagnosticNet_v2 = observer(() => {
  const [tsdIp, setTsdIp] = useState('');
  const [diagnosticPhase, setDiagnosticPhase] = useState('idle');
  const [icmpPhaseStatus, setIcmpPhaseStatus] = useState('waiting');
  const [ports, setPorts] = useState(createInitialPorts);
  const [listPing, setListPing] = useState([]);
  const [packetSize, setPacketSize] = useState(32);
  const [startedAt, setStartedAt] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [canStart, setCanStart] = useState(true);

  const refScrollList = useRef(null);
  const stopRequestedRef = useRef(false);
  const runIdRef = useRef(0);
  const icmpSessionActiveRef = useRef(false);
  const lastIcmpResultRef = useRef(null);

  const { isRunning, result, start: icmpStart, stop: icmpStop } = useICMP({
    host: async_state.server,
    packetSize,
    timeout: ICMP_TIMEOUT_MS,
    interval: ICMP_INTERVAL_MS,
    count: ICMP_COUNT,
  });

  const isRunningDiagnostic = isDiagnosticRunning(diagnosticPhase);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(netState => {
      setTsdIp(netState.details?.ipAddress || '');
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!canStart) {
      const timer = setTimeout(() => setCanStart(true), DEBOUNCE_MS);
      return () => clearTimeout(timer);
    }
  }, [canStart]);

  useEffect(() => {
    if (!result || !icmpSessionActiveRef.current) {
      return;
    }

    if (result === lastIcmpResultRef.current) {
      return;
    }
    lastIcmpResultRef.current = result;

    setListPing(prev => [
      ...prev,
      {
        id: prev.length,
        ms: result.rtt,
        ttl: result.ttl,
        status: result.status,
      },
    ]);

    refScrollList.current?.scrollToEnd({ animated: true });

    if (result.isEnded) {
      icmpSessionActiveRef.current = false;
      setIcmpPhaseStatus('done');
      if (!stopRequestedRef.current) {
        setDiagnosticPhase('done');
      }
    }
  }, [result]);

  const stopDiagnostic = useCallback(() => {
    stopRequestedRef.current = true;
    runIdRef.current += 1;
    icmpSessionActiveRef.current = false;
    icmpStop();
    setPorts(prev =>
      prev.map(port =>
        port.status === 'checking'
          ? {
              ...port,
              status: 'error',
              ms: port.ms,
              color: error,
            }
          : port,
      ),
    );
    setDiagnosticPhase('stopped');
    if (listPing.length > 0) {
      setIcmpPhaseStatus('done');
    }
  }, [icmpStop, listPing.length]);

  const runDiagnostic = useCallback(async () => {
    if (!canStart || isRunningDiagnostic) {
      return;
    }

    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    stopRequestedRef.current = false;
    icmpSessionActiveRef.current = false;
    lastIcmpResultRef.current = null;

    setCanStart(false);
    setReportOpen(false);
    setListPing([]);
    setPorts(createInitialPorts());
    setStartedAt(new Date());
    setDiagnosticPhase('checking_ports');
    setIcmpPhaseStatus('waiting');

    const portDefs = createPortDefinitions();

    setPorts(prev =>
      prev.map(port => ({
        ...port,
        status: 'checking',
        color: mastBlue,
      })),
    );

    const portResults = await Promise.all(
      portDefs.map(async (portDef, index) => {
        const startTime = Date.now();
        try {
          const ok = await withPortCheckTimeout(portDef.func());
          return {
            index,
            ok: !!ok,
            ms: Date.now() - startTime,
          };
        } catch (e) {
          return {
            index,
            ok: false,
            ms: Date.now() - startTime,
          };
        }
      }),
    );

    if (stopRequestedRef.current || runIdRef.current !== runId) {
      return;
    }

    setPorts(prev =>
      prev.map((port, index) => {
        const portResult = portResults[index];
        const status = portResult.ok ? 'ok' : 'error';
        return {
          ...port,
          status,
          ms: portResult.ms,
          color: getHttpPortColor(status, portResult.ms),
        };
      }),
    );

    setDiagnosticPhase('pause_before_icmp');
    await delay(PAUSE_BEFORE_ICMP_MS);

    if (stopRequestedRef.current || runIdRef.current !== runId) {
      return;
    }

    setDiagnosticPhase('icmp_running');
    setIcmpPhaseStatus('running');
    icmpSessionActiveRef.current = true;
    lastIcmpResultRef.current = null;
    icmpStart();
  }, [canStart, icmpStart, isRunningDiagnostic]);

  const onMainButtonPress = () => {
    if (!canStart && !isRunningDiagnostic && !isRunning) {
      state.visibleMessageServer(
        true,
        'Подождите... Задержка между нажатием 3 секунды',
      );
      return;
    }

    if (isRunningDiagnostic || isRunning) {
      stopDiagnostic();
      return;
    }

    runDiagnostic();
  };

  const changePacketSize = size => {
    if (isRunningDiagnostic || isRunning) {
      return;
    }
    setPacketSize(size);
  };

  const icmpStats = buildIcmpStats(listPing);
  const verdict = getVerdict(ports, listPing, diagnosticPhase);
  const phaseLabel = PHASE_LABELS[diagnosticPhase];
  const phaseColor = PHASE_COLORS[diagnosticPhase] || my_lite_grey;
  const showReportButton = diagnosticPhase !== 'idle';
  const mainButtonLabel =
    isRunningDiagnostic || isRunning ? 'Остановить проверку' : 'Проверка сети';

  const icmpStatusLabel =
    icmpPhaseStatus === 'waiting'
      ? 'Неизмерено ICMP-пинга'
      : icmpPhaseStatus === 'running'
      ? `ICMP: пакет ${listPing.length} из ${ICMP_COUNT}`
      : 'ICMP завершён';

  const styles = StyleSheet.create({
    container: {
      justifyContent: 'flex-start',
      gap: 2,
      padding: 6,
    },
    phaseRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 2,
      minHeight: 24,
    },
    phaseText: {
      flex: 1,
      fontSize: 16,
      fontWeight: '600',
    },
    reportBtn: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 4,
      borderWidth: 1,
      borderColor: mastBlue,
    },
    reportBtnText: {
      color: mastBlue,
      fontSize: 14,
      fontWeight: '600',
    },
    portRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 6,
      marginBottom: 2,
    },
    portStatusText: {
      fontSize: 14,
      flexShrink: 1,
      textAlign: 'right',
    },
    indicator: {
      width: 14,
      height: 14,
      borderRadius: 7,
    },
    btnCheckPing: {
      width: '100%',
      backgroundColor:
        isRunningDiagnostic || isRunning ? 'grey' : mastBlue,
      textAlign: 'center',
      paddingVertical: 6,
      paddingHorizontal: 8,
      borderRadius: 4,
      color: 'white',
      fontSize: 18,
      marginBottom: 2,
    },
    sizeBtn: {
      paddingLeft: 3,
      paddingRight: 3,
      paddingTop: 5,
      paddingBottom: 5,
      minWidth: 40,
      display: 'flex',
      alignItems: 'center',
      borderRadius: 4,
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: mastBlue,
    },
    sizeBtnText: {
      fontWeight: '500',
    },
    pingContainer: {
      width: '100%',
      display: 'flex',
      flexDirection: 'row',
      gap: 20,
      paddingLeft: '5%',
      marginBottom: 2,
    },
    sectionTitle: {
      marginTop: 2,
      marginBottom: 2,
      fontWeight: '600',
    },
    icmpPhaseText: {
      fontSize: 14,
      color: my_lite_grey,
      marginBottom: 2,
    },
    pingList: {
      flex: 1,
      width: '100%',
      minHeight: 45,
    },
    pingListEmpty: {
      flexGrow: 1,
      justifyContent: 'flex-start',
    },
    packetSizeRow: {
      marginTop: 2,
      marginBottom: 2,
    },
    reportBlock: {
      marginBottom: 12,
    },
    reportTitle: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 8,
      color: 'white',
    },
    reportLine: {
      fontSize: 14,
      marginBottom: 4,
      color: 'white',
    },
    reportVerdict: {
      fontSize: 16,
      fontWeight: '700',
      marginTop: 8,
    },
  });

  return (
    <View
      style={[PublicCss.styles.containerAgregationTop, styles.container]}
    >
      <View style={PublicCss.styles.btnContainer_sb}>
        <MyText>ip-адрес БД:</MyText>
        <MyText>{async_state.server}</MyText>
      </View>
      <View style={PublicCss.styles.btnContainer_sb}>
        <MyText>ip-адрес ТСД:</MyText>
        <MyText>{tsdIp}</MyText>
      </View>

      {phaseLabel ? (
        <View style={styles.phaseRow}>
          <Text style={[styles.phaseText, { color: phaseColor }]}>
            {phaseLabel}
          </Text>
          {showReportButton ? (
            <Pressable
              onPress={() => setReportOpen(true)}
              style={styles.reportBtn}
              accessibilityLabel="Отчёт"
              accessibilityRole="button"
            >
              <Text style={styles.reportBtnText}>Отчёт</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <MyText style={styles.sectionTitle}>Порты</MyText>
      {ports.map(port => (
        <View key={port.port} style={styles.portRow}>
          <MyText>порт: {port.port}</MyText>
          <Text style={[styles.portStatusText, { color: port.color }]}>
            {port.status === 'ok'
              ? `${PORT_STATUS_LABELS.ok} — ${port.ms} мс`
              : PORT_STATUS_LABELS[port.status]}
          </Text>
          <View style={[styles.indicator, { backgroundColor: port.color }]} />
        </View>
      ))}

      <View style={[PublicCss.styles.btnContainer_sb, styles.packetSizeRow]}>
        {PACKET_SIZES.map(size => {
          const active = packetSize === size;
          const disabled = isRunningDiagnostic || isRunning;
          return (
            <TouchableOpacity
              key={size}
              disabled={disabled}
              onPress={() => changePacketSize(size)}
              style={[
                styles.sizeBtn,
                {
                  backgroundColor: active ? mastBlue : 'transparent',
                  opacity: disabled ? 0.5 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.sizeBtnText,
                  { color: active ? 'white' : mastBlue },
                ]}
              >
                {size}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Pressable onPress={onMainButtonPress}>
        <Text style={styles.btnCheckPing}>{mainButtonLabel}</Text>
      </Pressable>

      <Text style={styles.icmpPhaseText}>{icmpStatusLabel}</Text>

      <ScrollView
        ref={refScrollList}
        style={[PublicCss.styles.listContainer, styles.pingList]}
        contentContainerStyle={listPing.length === 0 ? styles.pingListEmpty : null}
        nestedScrollEnabled
      >
        {listPing.length === 0 && icmpPhaseStatus === 'running' ? (
          <Text style={styles.icmpPhaseText}>Получение ответов…</Text>
        ) : null}
        {listPing.map((pingItem, index) =>
          pingItem.status === PingStatus.ECHO ? (
            <View key={`ping-${index}`} style={styles.pingContainer}>
              <Text
                style={{
                  color: getIcmpColor(pingItem.ms),
                  width: 100,
                }}
              >
                ping ={' '}
                {pingItem.ms >= 1
                  ? Math.round(pingItem.ms)
                  : `<${Math.round(pingItem.ms)}`}
                ms,
              </Text>
              <Text style={{ color: getIcmpColor(pingItem.ms) }}>
                ttl = {pingItem.ttl}
              </Text>
            </View>
          ) : (
            <View key={`ping-${index}`}>
              <Text style={{ color: error }}>Таймут соединения</Text>
            </View>
          ),
        )}
      </ScrollView>

      <ModalUI_v1 flag={reportOpen} setFlag={setReportOpen}>
        <View style={styles.reportBlock}>
          <Text style={styles.reportTitle}>Отчёт диагностики сети</Text>
          <Text style={styles.reportLine}>
            Начало: {formatDateTime(startedAt)}
          </Text>
          <Text style={styles.reportLine}>
            Сервер БД: {async_state.server}
          </Text>
          <Text style={styles.reportLine}>IP ТСД: {tsdIp || '—'}</Text>
          <Text style={styles.reportLine}>
            Фаза: {PHASE_LABELS[diagnosticPhase] || '—'}
          </Text>
          <Text style={styles.reportLine}>
            Размер ICMP-пакета: {packetSize} байт
          </Text>
        </View>

        <View style={styles.reportBlock}>
          <Text style={styles.reportTitle}>Порты</Text>
          {ports.map(port => (
            <Text key={`report-port-${port.port}`} style={styles.reportLine}>
              {port.port}:{' '}
              {port.status === 'ok'
                ? `OK — ${port.ms} мс`
                : port.status === 'error'
                ? 'Недоступен'
                : PORT_STATUS_LABELS[port.status]}
            </Text>
          ))}
        </View>

        <View style={styles.reportBlock}>
          <Text style={styles.reportTitle}>ICMP</Text>
          {icmpPhaseStatus === 'waiting' ? (
            <Text style={styles.reportLine}>Неизмерено</Text>
          ) : (
            <>
              <Text style={styles.reportLine}>
                Успешных ответов: {icmpStats.success} / {ICMP_COUNT}
                {diagnosticPhase === 'stopped'
                  ? ` (отправлено ${icmpStats.sent})`
                  : ''}
              </Text>
              <Text style={styles.reportLine}>
                Таймаутов: {icmpStats.timeouts}
              </Text>
              <Text style={styles.reportLine}>
                RTT мин / сред / макс:{' '}
                {icmpStats.min !== null
                  ? `${Math.round(icmpStats.min)} / ${icmpStats.avg} / ${Math.round(icmpStats.max)} мс`
                  : '—'}
              </Text>
              <Text style={styles.reportLine}>
                Потери: {icmpStats.lossPercent}%
              </Text>
            </>
          )}
        </View>

        <Text style={[styles.reportVerdict, { color: verdict.color }]}>
          {verdict.text}
        </Text>
      </ModalUI_v1>
    </View>
  );
});
