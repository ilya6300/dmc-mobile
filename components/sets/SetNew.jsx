import { View } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import { MyText } from '../UI/MyText';
import PublicCss from '../../style/PublicCss';
import state_sets from '../service/state/state_sets';
import async_state from '../service/state/async_state';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import QRScan from '../scanning/QRScan';
import apiRequest from '../service/api/api.request';
import state_debug from '../service/state/state_debug';
import state from '../service/state/state';
import { error, tasksGreen } from '../../style/var_style';
import { observer } from 'mobx-react-lite';
import audio_state from '../service/state/audio_state';
import state_aggregation from '../service/state/state_aggregation';
import { ModalPrinting } from '../agregation/ModalPrinting';
import { SetsInfo } from './SetInfo';
// import {hideNavigationBar} from 'react-native-navigation-bar-color';
import state_scan_code from '../service/state/state_scan_code';
import { ModeAggregatePrinter } from '../agregation/ModeAggregatePrinter';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import { TipografiyaAggrInfo } from '../agregation/TipografiyaAggrInfo';
import ModalUI_noAbs_v1 from '../UI/modal/ModalUI_noAbs_v1';
import { runParallelBuildAfterUnit } from '../agregation/parallelBuildAfterUnit';
import {
  formatIncompleteParentAggregateModalText,
  getStructureByLevel,
} from '../agregation/aggregationBuild.utils';
import { parseGs1Weight } from '../service/utils/gs1Weight';

const SetNew = observer(({ setNewSet }) => {
  const [message, setMessage] = useState('');
  const [clsMsg, setClsMsg] = useState('');
  const [queryAggrTypografiya, setQueryAggrTypografiya] = useState(false);
  const [queryAggrTypografiyaDM, setQueryAggrTypografiyaDM] = useState(false);
  const [queryNoCompleteParent, setQueryNoCompleteParent] = useState(false);

  const getPrintLevel = () => {
    if (state_aggregation.isParallelBuildActive()) {
      return state_aggregation.aggregationBuildActiveLvl;
    }
    return state_aggregation.aggregationCollection.level;
  };

  /** Идёт комплектация текущего набора (L0) — блокируем «Собрать» для L1. */
  const isCurrentSetAssemblyInProgress = () =>
    state_sets.setCollection.set?.some(s => (s.data?.length ?? 0) > 0);

  const disableIncompleteParentAssemble =
    state_aggregation.modal_printer_flag ||
    state_aggregation.aggregationCollection.groupParent.length === 0 ||
    isCurrentSetAssemblyInProgress();

  useLayoutEffect(() => {
    if (state.typography_sets) {
      setQueryAggrTypografiyaDM(true);
    }
    apiRequest.updateTask(state_aggregation.aggregationCollection.task, {
      status: 61,
    });
    setQueryAggrTypografiya(async_state.aggr_tipografiya);
    state_aggregation.setParameters('reprint', false);
    state.setStatusBar(false);
    const ensureParallelStructure = async () => {
      if (
        state_aggregation.aggregationBuildTargetLevel === 1 &&
        !getStructureByLevel(state_aggregation.structure_list_aggregation, 1) &&
        state_sets.setCollection.task
      ) {
        const task = await apiRequest.getTask(state_sets.setCollection.task);
        if (task?.dimensions) {
          await state_aggregation.getDimensions(task);
        }
      }
    };
    ensureParallelStructure();
  }, []);

  const checkDmSet = async dm_id => {
    if (state_aggregation.modal_printer_flag) return;
    try {
      state.setParameters('scan_allowed', false);
      const result = {
        _dm: null,
        gtin: null,
        error: null,
        isError: false,
      };

      const resultError = async message => {
        try {
          state.setScanAllowed(true);
          result.error = message;
          state_debug.addRowDebugAction(
            `Ошибка сбора набора! ${state_sets.setCollection.task}`,
            message,
            error,
          );
          setMessage(message);
          setClsMsg(error);
          result.isError = true;
        } catch (e) {
          console.error('resultError', e);
        } finally {
          state.setParameters('scan_allowed', true);
          audio_state.soundError();
        }
      };

      const parsedWeight = parseGs1Weight(
        dm_id.all_dm ?? `${dm_id.dm}${dm_id.tail ?? ''}`,
      );
      if (parsedWeight.found && !parsedWeight.valid) {
        await resultError(
          'Код не найден в базе данных или отсканирован не штучный код маркировки',
        );
        return result;
      }

      let resDM = await apiRequest.dmInfo(dm_id.dm);
      const checkResDM = async () => {
        const checkGTIN = state_sets.setCollection.set.find(
          g => g.gtin === resDM.gtin,
        );
        if (resDM.status !== 60 && resDM.status !== 80) {
          resultError(
            `Неподходящий статус. Статус КМ ${resDM.status}. Коды должны быть нанесены или введены в оборот`,
          );
          return result;
        }
        if (resDM.aggregate !== null && resDM.aggregate !== '') {
          resultError('Уже находится в наборе');
          return result;
        }
        if (!checkGTIN) {
          resultError(
            `Gtin не соответствует набору. Вы пытаетесь добавить gtin ${resDM.gtin}`,
          );
          return result;
        } else {
          if (checkGTIN.data.length === checkGTIN.amount) {
            resultError(
              `GTIN ${resDM.gtin} уже укомплектован в текущем наборе`,
            );
            return result;
          }

          const _dm = checkGTIN.data.find(d => d?.dm === dm_id.dm);
          if (_dm) {
            resultError(`КМ ${dm_id.dm} уже добавлена в текущем наборе`);
            return result;
          }
          result._dm = dm_id.dm;
          result.gtin = resDM.gtin;
          if (dm_id.tail && dm_id.tail !== 'null') {
            result.tail = dm_id.tail;
          }
          const backendWeight = Number(resDM.weight);
          if (parsedWeight.found) {
            result.weight = parsedWeight.grams;
          } else if (
            resDM.weight !== undefined &&
            resDM.weight !== null &&
            resDM.weight !== '' &&
            Number.isInteger(backendWeight) &&
            backendWeight >= 0
          ) {
            result.weight = backendWeight;
          }
          return result;
        }
      };
      if (resDM && JSON.stringify(resDM) !== '{}') {
        const resultCode = await checkResDM();
        return resultCode;
      } else {
        // если разрешена работа с типографскими вложениями
        if (state.typography_sets) {
          // Проверка на DataMatrix
          const checkStructuteCode = state_scan_code.checkDmCode(dm_id);
          const checkGTIN = state_sets.setCollection.set.find(
            g => g.gtin === checkStructuteCode.gtin,
          );
          if (!checkStructuteCode.isDM)
            return resultError(
              `Код не является DataMatrix кодом, добавить код в набор невозможно`,
            );
          if (!checkGTIN) return resultError(`gtin не соответствует заданию`);
          resDM = undefined;
          const numberTail91 = String(dm_id.tail.match(/91.*/));
          const numberTail92 = String(dm_id.tail.match(/92.*/));
          const numberTail93 = String(dm_id.tail.match(/93.*/)).replace(
            /310.*/,
            '',
          );
          const postObj = {
            status: 80,
            gtin: checkStructuteCode?.gtin,
            insert_by: 'tsd',
            crpt_state: 80,
            dm_tail:
              dm_id.tail && dm_id.tail !== 'null'
                ? dm_id.tail.replace(/^/, '')
                : '',
            taskid: state_aggregation.aggregationCollection?.task,
            verification_device: 'T',
            volume: 0,
            dm_91:
              numberTail91 && numberTail91 !== 'null'
                ? `${numberTail91.replace(/^/, '').replace(/92.*/, '')}`
                : null,
            dm_92:
              numberTail92 && numberTail92 !== 'null'
                ? `${numberTail92.replace(/^/, '').replace(/93.*/, '')}`
                : null,
            dm_93:
              numberTail93 && numberTail93 !== 'null'
                ? `${numberTail93.replace(/^/, '').replace(/$/gm, '')}`
                : null,
            // dm_8005: 'string', сиги
            crpt_template_idx: 0,
            dm: dm_id.dm, // убрать хвост
            aggregate: null,
          };
          if (parsedWeight.found) {
            postObj.weight = parsedWeight.grams;
          }
          resDM = await apiRequest.postDM(postObj);
          if (resDM) return await checkResDM();
        }
        resultError(
          `Код не найден в базе данных или отсканирован не штучный код маркировки`,
        );
        return result;
      }
    } catch (e) {
      console.error(e);
    }
  };

  const exitSet = () => {
    apiRequest.updateTask(state_aggregation.aggregationCollection.task, {
      status: 60,
    });
    state_aggregation.setParameters('modal_printer_flag', false);
    state_aggregation.resetAggregationBuildMode();
    state.setStatusBar(true);
    setNewSet(false);
  };

  const checkDM = async dm_id => {
    if (
      state_sets.setCollection.counter === state_sets.setCollection.size &&
      !async_state.aggr_tipografiya
    )
      return;
    if (!state.scan_allowed || state_aggregation.modal_printer_flag) return;
    try {
      const result = await checkDmSet(dm_id);
      if (!result.isError) {
        const res = state_sets.addCountSet(result);
        if (res) {
          setMessage(`КМ ${dm_id.dm} успешно добавлен в набор`);
          setClsMsg(tasksGreen);
        } else {
          nextAggregationFunc();
        }
        state.setScanAllowed(true);
      }
      state.setScanAllowed(true);
    } catch (e) {
      console.error(e);
    }
  };

  const nextAggregationFunc = async () => {
    setMessage('');
    state_aggregation.setCompleteSizeAggregation(
      state_aggregation.aggregationCollection.level,
    );
    await runParallelBuildAfterUnit({
      setsPayload: { type: 'sets' },
      onResetMessage: () => setMessage(''),
      onResetQueryNoCompleteParent: () => setQueryNoCompleteParent(false),
    });
  };

  const completeAggrigateNoComplect = async aggrParent => {
    setQueryNoCompleteParent(false);
    const func = async () => {
      if (!aggrParent) {
        if (state_aggregation.isParallelBuildActive()) {
          state_aggregation.setAggregationBuildActiveLvl(
            state_aggregation.aggregationCollection.level,
          );
        }
        const res = await state_aggregation.printCodeAggregation(
          state_aggregation.aggregationBuildActiveLvl,
        );
        if (!async_state.control_print_aggregation && res) {
          await nextAggregationFunc();
        }
      } else {
        const parentLvl = state_aggregation.aggregationBuildActiveLvl;
        const res = await state_aggregation.printCodeAggregation(parentLvl);
        if (!async_state.control_print_aggregation && res) {
          await nextAggregationFunc();
        }
      }
    };
    func();
    state.setParamrtersRetry('function', () => func());
  };

  const completeAgregateBtnOne = () => {
    if (state_aggregation.aggregationCollection.groupParent.length === 0) {
      return state.visibleMessageServer(
        true,
        'Агргеация не может быть с нулевым вложением!',
      );
    }
    const parentLevel = state_aggregation.aggregationCollection.level + 1;
    state_aggregation.setAggregationBuildActiveLvl(parentLevel);
    setQueryNoCompleteParent(true);
  };

  const closedParentNoComplete = () => {
    setQueryNoCompleteParent(false);
    state_aggregation.setAggregationBuildActiveLvl(
      state_aggregation.aggregationCollection.level,
    );
  };

  const completeSet = async () => {
    apiRequest.updateTask(state_aggregation.aggregationCollection.task, {
      status: 62,
    });
    state_aggregation.setParameters('modal_printer_flag', false);
    state_aggregation.resetAggregationBuildMode();
    state.setStatusBar(true);
    setNewSet(false);
  };

  const completePrinting = async aggr_id => {
    const print = await state_scan_code.completePrinting(
      aggr_id,
      getPrintLevel(),
    );
    if (print.status === 200) {
      nextAggregationFunc();
      state_aggregation.setModalPrinterFlag(false);
    }
  };

  const okTypografiyaDM = () => {
    setQueryAggrTypografiyaDM(false);
    console.log(
      'Пользователь дал согласия на то, что за сбор типографских вложений в наборе несёт ответственность. Подтвердил, что все коды в честном знаке введены в оборот',
    );
  };

  const cancelTypografiyaDM = () => {
    setQueryAggrTypografiyaDM(false);
    console.log(
      'Пользователь не дал согласия на то, что все коды в честном знаке введены в оборот. Режим работы с типографскими вложениями отключен',
    );
    state.setTypographySets(false);
    exitSet();
  };

  if (queryAggrTypografiyaDM) {
    return (
      <ModalUI_noAbs_v1
        text="У вас включена настройка которая позволяет работать с вложениями типографского типа. Обратите внимание, коды которые вы добавляете в набор должны быть введены в оборот в честном знаке. Ответственность за добавление кодов в данном случае, только на вас."
        ok={okTypografiyaDM}
        cancel={cancelTypografiyaDM}
        textOk="Продолжить"
        textCancel="Отключить"
      />
    );
  }

  if (queryAggrTypografiya) {
    return (
      <TipografiyaAggrInfo setQueryAggrTypografiya={setQueryAggrTypografiya} />
    );
  }

  if (queryNoCompleteParent) {
    const parentIncompleteInfo = `${
      state_aggregation.aggregationCollection.groupParent.length
    } из ${
      getStructureByLevel(
        state_aggregation.structure_list_aggregation,
        state_aggregation.aggregationCollection.level + 1,
      )?.size
    }`;
    return (
      <ModalUI_noAbs_v1
        text={formatIncompleteParentAggregateModalText(parentIncompleteInfo)}
        ok={() =>
          completeAggrigateNoComplect(
            state_aggregation.aggregationBuildActiveLvl,
          )
        }
        cancel={closedParentNoComplete}
        textOk="Собрать"
        textCancel="Вернуться"
      />
    );
  }

  return (
    <View style={[PublicCss.styles.containerSet, {}]}>
      <BackHandlerComponent />

      <View style={PublicCss.styles.btnContainer_sb}>
        <BtnStyle
          title="Завершить"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={completeSet}
          disabled={state.visibleSetting}
        />
        <BtnStyle
          title="Выход"
          style={{ width: state.wDisplay * 0.4 }}
          onPress={exitSet}
          disabled={state.visibleSetting}
        />
      </View>
      <ModeAggregatePrinter height={state.hDisplay * 0.5} />
      <MyText style={{ fontSize: 13, textAlign: 'start', width: '100%' }}>
        Задание: {state_sets.setCollection.task}
      </MyText>

      {!state_aggregation.modal_printer_flag ? (
        async_state.scan_camera ? (
          <View style={PublicCss.styles.listContainer}>
            <QRScan scanFunc={checkDM}>
              <SetsInfo
                message={message}
                clsMsg={clsMsg}
                onPressAssembleParent={completeAgregateBtnOne}
                disableParentAssemble={disableIncompleteParentAssemble}
              />
            </QRScan>
          </View>
        ) : (
          <View style={PublicCss.styles.listContainer}>
            <BroadcastReceiverScaner scanFunc={checkDM} />
            <SetsInfo
              message={message}
              clsMsg={clsMsg}
              onPressAssembleParent={completeAgregateBtnOne}
              disableParentAssemble={disableIncompleteParentAssemble}
            />
          </View>
        )
      ) : (
        <ModalPrinting
          lvl={getPrintLevel()}
          completePrinting={completePrinting}
          nextAggregationFunc={nextAggregationFunc}
        />
      )}
    </View>
  );
});

export default SetNew;
