import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import async_state from '../service/state/async_state';
import state_sets from '../service/state/state_sets';
import { observer } from 'mobx-react-lite';
import apiRequest from '../service/api/api.request';
import ListSets from './ListSets';
import SetNew from './SetNew';
import { GrayInfo } from '../UI/GrayInfo';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import { CheckSet } from './CheckSet';
import PublicCss from '../../style/PublicCss';
import PatchSet from './PatchSet';
import { QueryAggregationLevelChoice } from '../agregation/QueryAggregationLevelChoice';
import { hasNextAggregationLevel } from '../agregation/aggregationBuild.utils';

export const SetsStart = observer(() => {
  const [newSet, setNewSet] = useState(false);
  const [checkSet, setCheckSet] = useState(false);
  const [patchSet, setPatchSet] = useState(false);
  const [showLevelChoice, setShowLevelChoice] = useState(false);

  useEffect(() => {
    setNewSet(false);
    setCheckSet(false);
    setPatchSet(false);
    setShowLevelChoice(false);
    state_sets.resetCollection();
    state_aggregation.resetAggregationBuildMode();
    state_aggregation.setParameters('modal_printer_flag', false);
  }, [state_sets.type_sets]);

  const applyBuildTargetLevel = targetLevel => {
    const L = state_aggregation.aggregationCollection.level;
    state_aggregation.setAggregationBuildTargetLevel(targetLevel);
    state_aggregation.setAggregationBuildActiveLvl(L);
    if (Number(targetLevel) === Number(L)) {
      state_aggregation.clearGroupAggregationParent();
    }
  };

  const openSetWork = () => {
    setShowLevelChoice(false);
    setNewSet(true);
  };

  const assemblySet = async e => {
    await state_sets.assemblyStructure(e);
    if (state_sets.type_sets !== 'new') {
      setNewSet(true);
      return;
    }
    let taskForDimensions = e;
    if (!e?.dimensions || !e.dimensions['1']) {
      const full = await apiRequest.getTask(e.taskid);
      if (full) {
        taskForDimensions = full;
      }
    }
    await state_aggregation.getDimensions(taskForDimensions);
    const structure = state_aggregation.structure_list_aggregation;
    const L = state_aggregation.aggregationCollection.level;
    if (hasNextAggregationLevel(structure, L)) {
      setShowLevelChoice(true);
      return;
    }
    applyBuildTargetLevel(L);
    openSetWork();
  };

  const scanFunc = async dm_id => {
    try {
      const res = await apiRequest.getAggregationID(dm_id.dm);
      if (res) {
        const taskRes = await apiRequest.getTask(res.taskid);
        if (taskRes && taskRes.product.type === 'BUNDLE') {
          await state_sets.assemblyStructure(taskRes);
          await state_sets.assemblyGroup(dm_id.dm);
          if (res.status === 50) {
            return state.visibleMessageServer(true, 'Код отбракован');
          }
          state_sets.updateKeySetCollection('set_dm', res.unit_id);
          if (state_sets.type_sets === 'check') {
            setCheckSet(true);
          }
          if (state_sets.type_sets === 'patch') {
            for (const code of state_aggregation.aggregationCollection.group) {
              await state_sets.addCheakGroup(code);
            }
            setPatchSet(true);
          }
        } else {
          return state.visibleMessageServer(
            true,
            `${dm_id.dm} не является набором`,
          );
        }
      } else {
        return state.visibleMessageServer(
          true,
          `Код ${dm_id.dm} не найден в БД или не является набором`,
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (showLevelChoice && state_sets.type_sets === 'new') {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        <QueryAggregationLevelChoice
          wording="sets"
          onSelect={target => {
            applyBuildTargetLevel(target);
            openSetWork();
          }}
          onCancel={() => {
            setShowLevelChoice(false);
            state_aggregation.resetAggregationBuildMode();
            state_sets.resetCollection();
          }}
        />
      </View>
    );
  }

  if (!newSet && !checkSet && !patchSet) {
    return (
      <View style={PublicCss.styles.containerAgregation}>
        {state_sets.type_sets === 'new' ? (
          <ListSets assemblySet={assemblySet} />
        ) : (
          <>
            {async_state.scan_camera ? (
              <QRScan scanFunc={scanFunc}>
                <GrayInfo text="Отсканируйте код набора, чтобы проверить его состав" />
              </QRScan>
            ) : (
              <>
                <BroadcastReceiverScaner scanFunc={scanFunc} />
                <GrayInfo text="Отсканируйте код набора, чтобы проверить его состав" />
              </>
            )}
          </>
        )}
      </View>
    );
  }
  if (newSet) {
    return <SetNew setNewSet={setNewSet} />;
  }
  if (checkSet) {
    return <CheckSet setCheckSet={setCheckSet} />;
  }
  if (patchSet) {
    return <PatchSet setPatchSet={setPatchSet} />;
  }
});
