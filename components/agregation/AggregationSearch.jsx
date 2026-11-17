import React, { useLayoutEffect, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Text,
} from 'react-native';
import { observer } from 'mobx-react-lite';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import { GrayInfo } from '../UI/GrayInfo';
import async_state from '../service/state/async_state';
import apiRequest from '../service/api/api.request';
import state from '../service/state/state';
import state_status from '../service/state/state_status';
import state_aggregation from '../service/state/state_aggregation';
import routing from '../service/routing/routing';
import { fetchParentChain } from '../scanning/parentChainUtils';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { MyText } from '../UI/MyText';
import PublicCss from '../../style/PublicCss';
import {
  blackBack,
  greenSelect,
  my_lite_grey,
  tasksGreen,
  whiteBack,
} from '../../style/var_style';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import {
  findRowIndexByScan,
  isDmInfoHit,
  resolveChainStartIdFromAggregate,
  resolveChainStartIdFromUnit,
} from './aggregationSearch.utils';
import state_funcional from '../service/state/state_funcional';
import { useDmInfoArrayCameraOverlay } from '../scanning/useDmInfoArrayCameraOverlay';

const mapRowsWithConfirmed = chain =>
  chain.map(row => ({ ...row, confirmed: false }));

export const AggregationSearch = observer(() => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useLayoutEffect(() => {
    resetAll();
  }, []);

  const resetAll = () => {
    setRows([]);
    setLoading(false);
    state.setScanAllowed(true);
  };

  const enrichRowsWithAttachmentCounts = async chain => {
    const rows = await Promise.all(
      chain.map(async row => {
        const count = await state_funcional.getAttachments(row.level, row.code);
        return {
          ...row,
          attachmentsCount: count ?? null,
        };
      }),
    );
    console.log(
      `Поиск агрегации: сбор цепочки состава ${rows.length}`,
    );
    return rows;
  };

  const loadChain = async startId => {
    const visited = new Set();
    const chain = await fetchParentChain(
      startId,
      apiRequest.getAggregationID,
      visited,
      state_status.status_dm_info,
    );
    const withConfirmed = mapRowsWithConfirmed(chain);
    return enrichRowsWithAttachmentCounts(withConfirmed);
  };

  const handleFirstScan = async parsed => {
    if (loading) {
      return;
    }
    setLoading(true);
    try {
      const scannedCode = parsed.dm;
      const dm = await apiRequest.dmInfo(scannedCode);
      if (state.server_status !== 200) {
        return;
      }

      if (isDmInfoHit(dm)) {
        const resolved = resolveChainStartIdFromUnit(dm);
        if (resolved.kind === 'not_in_aggregate') {
          state.visibleMessageServer(true, 'Код не в агрегате');
          return;
        }
        if (resolved.kind !== 'chain') {
          return;
        }
        const chainRows = await loadChain(resolved.startId);
        if (chainRows.length === 0) {
          state.visibleMessageServer(
            true,
            'Не удалось загрузить цепочку агрегатов',
          );
          return;
        }
        setRows(chainRows);
        return;
      }

      const aggr = await apiRequest.getAggregationID(scannedCode);
      if (state.server_status !== 200) {
        return;
      }
      const resolvedAggr = resolveChainStartIdFromAggregate(aggr);
      if (resolvedAggr.kind === 'missing') {
        state.visibleMessageServer(
          true,
          `КМ "${scannedCode}" - отсутствует в базе!`,
        );
        return;
      }
      const chainRows = await loadChain(resolvedAggr.startId);
      if (chainRows.length === 0) {
        state.visibleMessageServer(
          true,
          'Не удалось загрузить цепочку агрегатов',
        );
        return;
      }
      setRows(chainRows);
    } catch (e) {
      console.error('AggregationSearch handleFirstScan', e);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmScan = parsed => {
    const idx = findRowIndexByScan(rows, parsed.dm, parsed.all_dm);
    if (idx < 0) {
      state.visibleMessageServer(true, 'Отсканирован не верный код');
      return;
    }
    setRows(prev =>
      prev.map((row, i) => (i === idx ? { ...row, confirmed: true } : row)),
    );
  };

  const onScan = async parsed => {
    if (!parsed?.dm) {
      return;
    }
    if (rows.length === 0) {
      await handleFirstScan(parsed);
    } else {
      handleConfirmScan(parsed);
    }
  };

  const { scanFunc: searchScanFunc, arrayOverlayProps: searchArrayOverlay } =
    useDmInfoArrayCameraOverlay(onScan, tasksGreen);

  const openSpeedForRow = row => {
    if (!row.confirmed) {
      state.visibleMessageServer(
        true,
        'Сперва отсканируйте код для подтверждения',
      );
      return;
    }
    state_aggregation.setPendingSearchOpenCode(row.code);
    state_aggregation.setTypeAggregation('speed');
    routing.navigate('agregationCheckSpeed');
  };

  const textColor = !async_state.black_theme ? blackBack : whiteBack;

  const ListBlock = () => (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.listContent}
      style={{ width: state.wDisplay * 0.95 }}
    >
      <MyText style={{ color: my_lite_grey }}>
        Найдите агрегат физически, отсканируйте код агрегата после этого нажмите
        на агрегат для быстрого изменения
      </MyText>
      {rows.map((row, index) => (
        <TouchableOpacity
          key={`${row.code}-${index}`}
          onPress={() => openSpeedForRow(row)}
          style={[
            styles.rowCard,
            {
              borderColor: row.confirmed ? greenSelect : textColor,
              backgroundColor: row.confirmed ? greenSelect : 'transparent',
            },
          ]}
        >
          <MyText style={{ color: row.confirmed ? '#fff' : textColor }}>
            Задание: {row.taskid ?? '—'}
          </MyText>
          <MyText style={{ color: row.confirmed ? '#fff' : textColor }}>
            Уровень агрегата: {row.level ?? '—'}
          </MyText>
          <MyText style={{ color: row.confirmed ? '#fff' : textColor }}>
            Количество вложений:{' '}
            {row.attachmentsCount != null ? row.attachmentsCount : '—'}
          </MyText>
          <MyText style={{ color: row.confirmed ? '#fff' : textColor }}>
            № агрегата: {row.number_in_task ?? '—'}
          </MyText>
          <MyText
            style={{
              color: row.confirmed ? '#fff' : textColor,
              flexShrink: 1,
            }}
          >
            Код: {row.code}
          </MyText>
          <MyText style={{ color: row.confirmed ? '#fff' : textColor }}>
            Статус: {row.status}
          </MyText>
        </TouchableOpacity>
      ))}
      <BtnStyle
        style={{ width: state.wDisplay * 0.8, marginTop: 16 }}
        title="Очистить"
        onPress={resetAll}
      />
    </ScrollView>
  );

  const ScanBlock = () =>
    async_state.scan_camera ? (
      <QRScan scanFunc={searchScanFunc} {...searchArrayOverlay}>
        <Text style={styles.cameraHint}>
          {rows.length === 0
            ? 'Для поиска агрегата отсканируйте код вложения'
            : 'Отсканируйте код из списка для подтверждения'}
        </Text>
      </QRScan>
    ) : (
      <View style={styles.containerScaner}>
        <BroadcastReceiverScaner scanFunc={onScan} />
        {rows.length === 0 ? (
          <GrayInfo text="Для поиска агрегата отсканируйте код вложения" />
        ) : (
          <GrayInfo text="Отсканируйте код из списка для подтверждения" />
        )}
      </View>
    );

  return (
    <View style={[PublicCss.styles.heightContainerSb, styles.root]}>
      <BackHandlerComponent />
      {rows.length > 0 ? <ListBlock /> : null}
      <ScanBlock />
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    width: state.wDisplay,
    flex: 1,
  },
  containerScaner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: state.wDisplay,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 8,
    alignItems: 'center',
  },
  rowCard: {
    width: state.wDisplay * 0.97,
    borderBottomWidth: 1,
    borderRadius: 10,
    padding: 8,
    // marginBottom: 8,
    gap: '2%',
  },
  cameraHint: {
    color: 'white',
    backgroundColor: '#00000030',
    padding: 5,
    borderRadius: 7,
    fontSize: 22,
    marginTop: 25,
  },
});
