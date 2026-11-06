import { View, Text, StyleSheet } from 'react-native';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { blackBack, error, tasksGreen, whiteBack } from '../../style/var_style';
import apiRequest from '../service/api/api.request';
import async_state from '../service/state/async_state';
import QRScan from '../scanning/QRScan';
import state from '../service/state/state';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import audio_state from '../service/state/audio_state';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import { QueryTaskAgregation } from '../scanning/QueryTaskAgregation';
import state_aggregation from '../service/state/state_aggregation';
import { ModalPrinting } from '../agregation/ModalPrinting';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';
import PublicCss from '../../style/PublicCss';
import { GrayInfo } from '../UI/GrayInfo';
import { ModeAggregatePrinter } from '../agregation/ModeAggregatePrinter';
import state_debug from '../service/state/state_debug';
import ModalUI_noAbs_v1 from '../UI/modal/ModalUI_noAbs_v1';
import {
  formatIncompleteParentAggregateModalText,
  getStructureByLevel,
} from '../agregation/aggregationBuild.utils';
import state_scan_code from '../service/state/state_scan_code';
import { TipografiyaAggrInfo } from '../agregation/TipografiyaAggrInfo';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { BtnTimer } from '../UI/buttons/BtnTimer';
import state_status from '../service/state/state_status';
import checkDm from '../agregation/check.dm';
import dataUtils from '../service/utils/data.utils';
import taskUtils from '../service/utils/task.utils';
import { truncateText, TEXT_LIMIT } from '../service/utils/text.utils';
import { parseGs1Weight } from '../service/utils/gs1Weight';
import { SerializationArrayScanQueue } from '../scanning/serializationArrayScan';
import { fullMessageForStatus } from '../scanning/serializationScanStatus.utils';
import { serializationArrayUnit } from './serializationArrayMode';

export const Serialization = observer(
  ({
    task,
    setSerialization,
    autoFlag,
    autoScanBuffer,
    // setTaskDano,
    setAutoFlag,
    setAutoOpenTask,
  }) => {
    const [query, setQuery] = useState(true);
    const [queryAggrTypografiya, setQueryAggrTypografiya] = useState(false);
    const [queryClosed, setQueryClosed] = useState(false);
    const [closedModalFlag, setClosedModalFlag] = useState(false);
    const [loadingPage, setLoadingPage] = useState(false);
    const [inWork, setInWork] = useState(false);
    const [arrayOverlayRevision, setArrayOverlayRevision] = useState(0);
    const [queryNoComplete, setQueryNoComplete] = useState(false);
    const [queryNoCompleteParent, setQueryNoCompleteParent] = useState(false);
    const arrayScanQueueRef = useRef(null);
    const serializationCtxRef = useRef({});

    const bumpArrayOverlay = useCallback(() => {
      setArrayOverlayRevision(v => v + 1);
    }, []);

    useLayoutEffect(() => {
      // state_aggregation.setParameters('weight', 0);
      state_aggregation.setParameters('agregationLoading', true);
      state_aggregation.setModalPrinterFlag(false);
      state_aggregation.setParameters('tasks', task);
      state_scan_code.type_tipografiya = {};
      setQueryAggrTypografiya(async_state.aggr_tipografiya); // Устанавливаем значение работы с типографскими кодами маркировки
      state.setScanAllowed(true);
      state_aggregation.setParameters('reprint', false);
      state_aggregation.resetaggregationCollection();
      state_aggregation.clearGroupAggregationParent();
      state.readCounterVerification(task.count.verified, task.count.defects);
      state.setStatusBar(false);
      state_aggregation.updateActiveLvlAggrSer('activeLvl', 0);
      if (task.status === 6) {
        console.log(
          'Взято задание в сериализацию ',
          task.taskid,
          'Статус задания "Готов к сериализации на линии" изменён на "Идёт сериализация на линии"',
        );

        apiRequest.updateTask(task.taskid, { status: 7 });
      } else {
        console.log(
          'Взято задание в сериализацию ',
          task.taskid,
          'Статус задания "Идёт сериализация на линии"',
        );
        disableClosedTask();
        setInWork(true);
      }

      state_aggregation.setTypeAggregation('serialization');
      state.setStatusBar(false);
      if (autoFlag) {
        console.log(
          "!state_aggregation.setParameters('tasks', task);",
          state_aggregation.tasks,
        );
        serialization(autoScanBuffer);
      }
      if (JSON.stringify(task.dimensions) === '{}') {
        setQuery(false);
        setLoadingPage(true);
      }
      state_aggregation.aggregationCollection.task = task.taskid;
    }, []);

    const updateClosedTask = async statusNumber => {
      state.writeScanMessage('');
      setAutoOpenTask(true);
      setSerialization(false);
      state_aggregation.setModalPrinterFlag(false);
      state.setStatusBar(true);
      if (!inWork) {
        console.log(
          'Задание',
          task.taskid,
          'Статус задания "Идёт сериализация на линии" изменён на "Готов к сериализации на линии"',
        );
        apiRequest.updateTask(task.taskid, { status: statusNumber });
      } else {
        console.log('Задание', task.taskid, 'закрыто без изменения статуса');
      }
    };

    const interruptTask = async () => {
      setQueryClosed(true);
      await updateClosedTask(6);
    };
    const [clsBarcodeColor, setClsBarcodeColor] = useState(tasksGreen);
    const scanSeccess = dm => {
      setClsBarcodeColor(tasksGreen);
      audio_state.soundSeccess();
      console.log(`${dm} успешно сериализован`);
      state_debug.addRowDebugAction(
        `Сериализация задания ${task.taskid}`,
        `${dm} успешно сериализован`,
        tasksGreen,
      );
    };
    const scanError = () => {
      audio_state.soundError();
      setClsBarcodeColor(error);
      state.setScanAllowed(true);
      state.writeScanMessage(state_status.status_dm.message);
    };
    let useDM = [];

    const disableClosedTask = () => {
      state.visibleMessageServer(
        true,
        'Задание взято в работу при статусе  отличном от "Готов к сериализации на линии". Завершать задание запрещено',
      );
    };

    const serialization = async dm_id => {
      try {
        // Уведомление, что сканирование заперещено. Причина собирается агрегат
        if (!state.scan_allowed) {
          return state.visibleMessageServer(
            true,
            'Сканирование запрещено, выполняется операция сбора агрегата, пожалуйста, подождите...',
          );
        }
        if (useDM.includes(dm_id.dm)) {
          state_status.writeErrorCode(16, dm_id.dm);
          return scanError();
        }
        const parsedWeight = parseGs1Weight(
          dm_id.all_dm ?? `${dm_id.dm}${dm_id.tail ?? ''}`,
        );
        if (parsedWeight.found && !parsedWeight.valid) {
          state_status.writeErrorCode(12, dm_id.dm);
          return scanError();
        }

        if (state_aggregation.aggregationActive?.yes) {
          if (
            state_aggregation.aggregationCollection.group.length ===
            state_aggregation.structure_list_aggregation[0]?.size
          ) {
            state.setScanAllowed(false);
          }
        }
        if (state_aggregation.modal_printer_flag) {
          state.setScanAllowed(true);
          return;
        }

        if (state.count_verification >= task.amount && !task?.use_printed_dm) {
          state.setScanAllowed(true);
          return;
        }
        let dmScan = await apiRequest.dmInfo(dm_id.dm);
        // Сценарий с типографскими КМ

        if (
          task.use_printed_dm &&
          task.use_printed_dm !== null &&
          JSON.stringify(dmScan) === '{}'
        ) {
          console.log('Сканирование типографского КМ');
          const validate = state_scan_code.checkDmCode(dm_id);
          // const validateDM = String(dm_id.dm.match(/^01\d{14}21.*/));
          // const validateGTIN = String(dm_id.dm.match(/^01\d{14}/)).replace(
          //   /^\d\d/,
          //   '',
          // );
          // Проверка на gtin
          if (validate.gtin !== task?.product?.gtin) {
            return state.visibleMessageServer(
              true,
              'Отсканированный gtin не соответвтует gtin задания',
              'error',
            );
          }
          // return;
          if (
            validate.dm !== null &&
            validate.dm !== 'null' &&
            dm_id.tail !== 'null'
          ) {
            const numberTail91 = String(dm_id.tail.match(/91.*/));
            const numberTail92 = String(dm_id.tail.match(/92.*/));
            const numberTail93 = String(dm_id.tail.match(/93.*/)).replace(
              /310.*/,
              '',
            );
            await checkDm.checkResultCodeDM(dm_id.dm, true);
            if (state_status.status_dm.error) {
              return scanError();
              // return state_status.showMessageStatusCode();
            }
            dmScan = {
              status: 20,
              gtin: task?.product?.gtin,
              insert_by: 'tsd',
              crpt_state: 10,
              dm_tail:
                dm_id.tail && dm_id.tail !== 'null'
                  ? dm_id.tail.replace(/^/, '')
                  : '',
              task: task?.taskid,
              verification_device: 'T',
              volume: 0,
              weight: parsedWeight.found ? parsedWeight.grams : 0,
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
              crpt_template_idx: task.product.crpt_template_idx,
              dm: dm_id.dm, // убрать хвост
              aggregate: null,
            };
            await apiRequest.postDM(dmScan);
          } else {
            state_status.writeErrorCode(12, dm_id.dm);
            return scanError();
          }
        }
        if (dmScan === null) {
          dmScan = await apiRequest.dmInfo(dm_id.dm);
        }
        console.log(
          '!lifeCode 1',
          lifeCode,
          dmScan,
          dmScan.emission_date,
          task.product,
          task,
        );
        // Проверка на срок жизни
        const lifeCode = await state.checkLifeCode(
          task.product.pg_name,
          dmScan.emission_date,
        );
        if (lifeCode === 'expired') {
          audio_state.soundError();
          setClsBarcodeColor(error);
          state.setScanAllowed(true);
          return state.writeScanMessage(`Срок жизни кода истёк!`);
        }
        if (JSON.stringify(dmScan) !== '{}') {
          useDM = [...useDM, dm_id.dm];
        }
        await checkDm.checkResultCodeDM(dm_id.dm, false, dmScan);
        // Проверка на срок жизни

        if (state_status.status_dm.error) {
          return scanError();
        }
        const dateZ = new Date();
        const dateString = JSON.stringify(dateZ);
        const date = dateString.replace(/Z/g, '');
        const updateDM = {
          scandate: JSON.parse(date),
          taskid: task.taskid,
          status: 30,
        };
        if (dm_id.tail && dm_id.tail !== 'null') {
          updateDM.dm_tail = dm_id.tail.replace(/^/, '');
        }
        if (parsedWeight.found) {
          updateDM.weight = parsedWeight.grams;
        }
        //Сохраняем функцию на случай отвала интернета
        async_state.url = `http://${async_state.server}:${async_state.port}/api/`;
        const func = async () => {
          try {
            const patch_res = await apiRequest.patchDM(
              dm_id.dm,
              updateDM,
              'verified',
              task.taskid,
            );
            state.setScanAllowed(false);
            if (patch_res === 200) {
              scanSeccess(dm_id.dm);
              const completeTasks = async () => {
                if (
                  task.amount === state.count_verification &&
                  !task?.use_printed_dm
                ) {
                  if (
                    async_state.auto_task_complite &&
                    !state_aggregation.modal_printer_flag &&
                    !async_state.control_print_aggregation
                  ) {
                    state.visibleMessageServer(
                      true,
                      'Задание завершено автоматически!',
                    );
                    await closedTasks();
                  }
                }
              };
              state.writeScanMessage(`КМ ${dm_id.dm} успешно отсканирован`);
              await completeTasks();
              if (
                state_aggregation.aggregationActive?.yes === true &&
                JSON.stringify(task.dimensions) !== '{}'
              ) {
                if (dmScan.aggregate !== null) {
                  state_status.writeErrorCode(2, dm_id.dm);
                  return scanError();
                } else {
                  const aggregationItem = { dm: dm_id.dm, check: true };
                  const backendWeight = Number(dmScan.weight);
                  if (
                    dmScan.weight !== undefined &&
                    dmScan.weight !== null &&
                    dmScan.weight !== '' &&
                    Number.isInteger(backendWeight) &&
                    backendWeight >= 0
                  ) {
                    aggregationItem.weight = backendWeight;
                  }
                  const added = await state_aggregation.addDMGroup(
                    aggregationItem,
                    dm_id.tail,
                  );
                  if (added === false) {
                    return scanError();
                  }
                  if (
                    state_aggregation.aggregationCollection.group.length ===
                    state_aggregation.structure_list_aggregation[0]?.size
                  ) {
                    completeAggrigateNoComplect(undefined);
                  }
                }
              } else {
                state.setScanAllowed(true);
                await completeTasks();
              }
              if (
                state_aggregation.aggregationCollection.group.length !==
                state_aggregation.structure_list_aggregation[0]?.size
              ) {
                state.setScanAllowed(true);
              }
            } else {
              state.setScanAllowed(true);
            }
          } catch (e) {
            state.setScanAllowed(true);
            console.error(e);
          } finally {
            return true;
          }
        };
        state.setParamrtersRetry('function', () => func());
        await func();
      } catch (e) {
        console.error('Ошибка во время сериализации кода', dm_id.dm, e);
      }
    };

    const completeAgregateBtn = () => {
      console.log('Нажата кнопка сбора агрегата 0 уровня');
      completeAggrigate();
    };

    const completeAgregateBtnOne = () => {
      console.log('Нажата кнопка сбора агрегата 1 уровня');
      if (state_aggregation.aggregationCollection.groupParent.length === 0) {
        return state.visibleMessageServer(
          true,
          `Агргеация не может быть с нулевым вложением!`,
        );
      }
      state_aggregation.updateActiveLvlAggrSer('activeLvl', 1);
      // setLvl(1);
      return setQueryNoCompleteParent(true);
    };

    const completeAggrigate = async () => {
      if (state_aggregation.aggregationCollection.group.length === 0) {
        return state.visibleMessageServer(
          true,
          `Агргеация не может быть с нулевым вложением!`,
        );
      }
      return setQueryNoComplete(true);
    };

    const completeAggrigateNoComplect = async aggrParent => {
      // aggrParent - используется только тогда, когда мы заевершаем неполный агрегат 1 уровня
      // Сохраняем функцию, на случай отвала интернета
      const func = async () => {
        setQueryNoComplete(false);
        setQueryNoCompleteParent(false);

        if (!aggrParent) {
          const res = await state_aggregation.printCodeAggregation(
            state_aggregation.aggregationActive.activeLvl,
          );
          if (!async_state.control_print_aggregation && res) {
            nextAggregationFunc();
          }
        }
        // если принудительно нажата кнопка сбора агрегата 1 уровня
        if (aggrParent) {
          const res = await state_aggregation.printCodeAggregation(
            state_aggregation.aggregationActive.activeLvl,
          );
          if (!async_state.control_print_aggregation && res) {
            await state_aggregation.nextAggregation(
              state_aggregation.aggregationActive.activeLvl,
            );
          }
        }
      };
      func();
      state.setParamrtersRetry('function', () =>
        func(state_aggregation.aggregationActive.activeLvl),
      );
      //
    };

    const closedTasks = async () => {
      await updateClosedTask(8);
      // setTaskDano(true);
    };

    const nextAggregationFunc = async () => {
      try {
        const res = await state_aggregation.nextAggregation(
          state_aggregation.aggregationActive.activeLvl,
        );
        // получаем aggrID для получения веса
        const aggrID = await apiRequest.getAggregationID(
          state_aggregation.aggregationCollection.aggr_dm.replace(
            state.reg_x_tail,
            '',
          ),
        );
        if (res) {
          if (
            async_state.control_print_aggregation &&
            state_aggregation.aggregationActive.activeLvl === 1
          ) {
            return state_aggregation.updateActiveLvlAggrSer('activeLvl', 0);
          }
          if (state_aggregation.aggregationActive.level === 1) {
            if (
              state_aggregation.aggregation_counter_parent <
                state_aggregation.structure_list_aggregation[1]?.size &&
              state_aggregation.aggregationActive.activeLvl === 0
            ) {
              if (aggrID) {
                const checkParent = state_aggregation.addDMGroupParent(
                  state_aggregation.aggregationCollection.aggr_dm,
                  state_aggregation.aggregationActive.activeLvl,
                  aggrID.weight,
                );

                if (checkParent) {
                  if (
                    state_aggregation.aggregation_counter_parent ===
                    state_aggregation.structure_list_aggregation[1]?.size
                  ) {
                    state_aggregation.updateActiveLvlAggrSer('activeLvl', 1);
                    // Сохраняем функцию, на случай отвала интернета
                    state.setParamrtersRetry('function', () =>
                      state_aggregation.printCodeAggregation(
                        state_aggregation.aggregationActive.activeLvl,
                      ),
                    );
                    return await state_aggregation.printCodeAggregation(
                      state_aggregation.aggregationActive.activeLvl,
                    );
                    // }
                  }
                }
              }
            }
          }
        }
      } catch (e) {
        console.error('nextAggregationFunc e', e);
      }
    };

    serializationCtxRef.current = {
      task,
      completeAggrigateNoComplect,
      closedTasks,
      scanSeccess,
    };

    useEffect(() => {
      const useArraySerialization =
        loadingPage &&
        async_state.array_scan_camera &&
        !task?.use_printed_dm;
      if (!useArraySerialization) {
        arrayScanQueueRef.current = null;
        return;
      }

      arrayScanQueueRef.current = new SerializationArrayScanQueue({
        onSessionUpdate: () => bumpArrayOverlay(),
        canStartScan: dm_id => {
          const queue = arrayScanQueueRef.current;
          if (state_aggregation.modal_printer_flag) {
            return { allowed: false, waitSlot: true };
          }
          if (
            state.count_verification + (queue?.reservedSlots ?? 0) >=
              task.amount &&
            !task?.use_printed_dm
          ) {
            return {
              allowed: false,
              statusCode: 15,
              fullMessage: fullMessageForStatus(15, dm_id?.dm),
            };
          }
          if (
            !state_aggregation.aggregationActive?.yes ||
            JSON.stringify(task.dimensions) === '{}'
          ) {
            return { allowed: true };
          }
          const size0 =
            state_aggregation.structure_list_aggregation[0]?.size ?? 0;
          const groupUsed =
            state_aggregation.aggregationCollection.group.length +
            (queue?.reservedSlots ?? 0);
          if (groupUsed >= size0) {
            return { allowed: false, waitSlot: true };
          }
          if (state_aggregation.aggregationActive.level === 1) {
            const parentSize =
              state_aggregation.structure_list_aggregation[1]?.size ?? 0;
            if (
              state_aggregation.aggregationCollection.groupParent.length >=
              parentSize
            ) {
              return { allowed: false, waitSlot: true };
            }
          }
          return { allowed: true };
        },
        processScan: dm_id => {
          const ctx = serializationCtxRef.current;
          return serializationArrayUnit(dm_id, {
            task: ctx.task,
            onMarkAccepted: dm => {
              arrayScanQueueRef.current?.markAccepted(dm);
            },
            onAggregateComplete: ctx.completeAggrigateNoComplect,
            onScanSuccessMessage: dm => {
              ctx.scanSeccess(dm);
              state.writeScanMessage(`КМ ${dm} успешно отсканирован`);
            },
            onCompleteTasks: async () => {
              if (
                ctx.task.amount === state.count_verification &&
                !ctx.task?.use_printed_dm
              ) {
                if (
                  async_state.auto_task_complite &&
                  !state_aggregation.modal_printer_flag &&
                  !async_state.control_print_aggregation
                ) {
                  state.visibleMessageServer(
                    true,
                    'Задание завершено автоматически!',
                  );
                  await ctx.closedTasks();
                }
              }
            },
          });
        },
      });
      if (autoScanBuffer?.dm) {
        arrayScanQueueRef.current.setSeedDm(autoScanBuffer.dm);
      }
      state_aggregation.aggregationCollection.group?.forEach(item => {
        if (item?.dm) {
          arrayScanQueueRef.current?.markAccepted(item.dm);
        }
      });
      bumpArrayOverlay();
      return () => {
        arrayScanQueueRef.current = null;
      };
    }, [
      loadingPage,
      task?.taskid,
      task?.use_printed_dm,
      autoScanBuffer?.dm,
      bumpArrayOverlay,
    ]);

    const useArrayCameraSerialization =
      loadingPage &&
      async_state.array_scan_camera &&
      !task?.use_printed_dm;

    const onArraySerializationScan = useCallback(dm_id => {
      arrayScanQueueRef.current?.touch(dm_id);
    }, []);

    const onArraySerializationLost = useCallback(dm => {
      arrayScanQueueRef.current?.dropSession(dm);
    }, []);

    const getArraySerializationOverlay = useCallback(
      dm =>
        arrayScanQueueRef.current?.overlayPresentationFor(
          dm,
          clsBarcodeColor,
        ) ?? { color: clsBarcodeColor, label: '…' },
      [clsBarcodeColor, arrayOverlayRevision],
    );

    const onArraySerializationTap = useCallback(dm_id => {
      const dm = dm_id?.dm;
      if (!dm) {
        return;
      }
      const text =
        arrayScanQueueRef.current?.getSessionFullMessage(dm) ||
        fullMessageForStatus(11, dm);
      if (text) {
        state.visibleMessageServer(true, text);
      }
    }, []);

    const ModalExitSerialization = () => {
      return (
        <View style={PublicCss.styles.containerAgregationTop}>
          <BackHandlerComponent />
          <GrayInfo text="Вы уверены, что хотите прервать выполнение сериализации? Статус задания вернется на 'Готов к сериализации'" />
          <View style={PublicCss.styles.btnContainer_sb}>
            <BtnStyle
              title="Вернуться"
              style={{ width: state.wDisplay * 0.4 }}
              onPress={() => setQueryClosed(false)}
            />
            <BtnStyle
              title="Прервать"
              style={{ width: state.wDisplay * 0.4 }}
              onPress={interruptTask}
            />
          </View>
        </View>
      );
    };

    const closedParentNoComplete = () => {
      setQueryNoCompleteParent(false);
      state_aggregation.updateActiveLvlAggrSer('activeLvl', 0);
    };

    const ClosedModal = () => {
      return (
        <View style={PublicCss.styles.containerAgregationTop}>
          <BackHandlerComponent />
          {task.amount === state.count_verification ? (
            <GrayInfo text="Задание полностью собрано, завершить?" />
          ) : (
            <GrayInfo text="Задание собрано не полностью, вы уверены , что хотите завершить его?" />
          )}

          <View style={PublicCss.styles.btnContainer_sb}>
            <BtnStyle
              title="Завершить"
              style={{ width: state.wDisplay * 0.4 }}
              onPress={closedTasks}
              disabled={state.visibleSetting}
            />
            <BtnStyle
              title="Вернуться"
              style={{ width: state.wDisplay * 0.4 }}
              onPress={() => setClosedModalFlag(false)}
              disabled={state.visibleSetting}
            />
          </View>
        </View>
      );
      // }
    };

    const completePrinting = async aggr_id => {
      const print = await state_scan_code.completePrinting(
        aggr_id,
        state_aggregation.aggregationActive.activeLvl,
      );
      if (print.status === 200) {
        nextAggregationFunc();
        state_aggregation.setModalPrinterFlag(false);
      }
    };

    const SerialisationInfo = observer(() => {
      if (loadingPage) {
        return (
          <View style={styles.containerInfo}>
            <BackHandlerComponent />
            <View>
              <Text
                style={[
                  styles.scanMessage,
                  {
                    color: clsBarcodeColor,
                  },
                ]}
              >
                {state.scan_message}
              </Text>
            </View>
            <MyText
              style={styles.containerSerializationName}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {task.product.name}
            </MyText>
            <View style={styles.containerSerializationVerificationAndDefects}>
              <View style={styles.containerSerializationVerification}>
                <MyText style={styles.taskSerializationText}>
                  Верифицировано из
                  <MyText style={styles.taskSerializationTextAmount}>
                    {task.amount}
                  </MyText>
                </MyText>
                <MyText style={styles.taskSerializationVerificationText}>
                  {state.count_verification}
                </MyText>
              </View>
              {state_aggregation.aggregationActive?.yes &&
              JSON.stringify(task.dimensions) !== '{}' ? (
                <View style={styles.containerSerializationDefects}>
                  <MyText style={styles.taskSerializationText}>
                    <View style={PublicCss.styles.w100}>
                      <View style={PublicCss.styles.w100}>
                        <MyText style={styles.taskSerializationText}>
                          {truncateText(
                            state_aggregation.structure_list_aggregation[0]
                              ?.name,
                            TEXT_LIMIT.INLINE,
                          )}
                        </MyText>
                      </View>
                      <View style={PublicCss.styles.w100}>
                        <MyText>
                          <MyText style={styles.taskSerializationTextAmount}>
                            {/* {state_aggregation.aggregation_counter} */}
                            {
                              state_aggregation.aggregationCollection.group
                                .length
                            }
                          </MyText>
                          из
                          <MyText style={styles.taskSerializationTextAmount}>
                            {
                              state_aggregation.structure_list_aggregation[0]
                                ?.size
                            }
                          </MyText>
                        </MyText>
                      </View>
                    </View>
                  </MyText>
                  {state_aggregation.aggregationActive.level === 0 ? (
                    <MyText>
                      <View>
                        <MyText style={styles.taskSerializationText}>
                          собрано{' '}
                          {truncateText(
                            state_aggregation.structure_list_aggregation[0]
                              ?.name,
                            TEXT_LIMIT.INLINE,
                          )}{' '}
                        </MyText>
                      </View>
                      <View style={styles.taskSerializationTextAmount}>
                        <MyText style>
                          <MyText style={styles.taskSerializationTextAmount}>
                            {
                              state_aggregation.structure_list_aggregation[0]
                                ?.verified
                            }
                          </MyText>{' '}
                          из{' '}
                          <MyText style={styles.taskSerializationTextAmount}>
                            {state_aggregation.aggregationCollection.amount /
                              state_aggregation.structure_list_aggregation[0]
                                ?.size}
                          </MyText>
                        </MyText>
                      </View>

                      <BtnStyle
                        title="Собрать"
                        color={tasksGreen}
                        style={{ width: state.wDisplay * 0.4 }}
                        onPress={completeAgregateBtn}
                        disabled={
                          state_aggregation.aggregationCollection.group
                            .length === 0
                        }
                      />
                    </MyText>
                  ) : (
                    <MyText style={styles.taskSerializationText}>
                      <View>
                        <BtnStyle
                          title="Собрать"
                          color={tasksGreen}
                          style={{ width: state.wDisplay * 0.4 }}
                          onPress={completeAgregateBtn}
                          disabled={
                            state_aggregation.aggregationCollection.group
                              .length === 0
                          }
                        />
                        <View>
                          <MyText style={styles.taskSerializationText}>
                            {truncateText(
                              state_aggregation.structure_list_aggregation[1]
                                ?.name,
                              TEXT_LIMIT.INLINE,
                            )}
                          </MyText>
                        </View>
                        <View>
                          <MyText>
                            <MyText style={styles.taskSerializationTextAmount}>
                              {
                                state_aggregation.aggregationCollection
                                  ?.groupParent.length
                              }
                            </MyText>
                            из
                            <MyText style={styles.taskSerializationTextAmount}>
                              {
                                state_aggregation.structure_list_aggregation[1]
                                  ?.size
                              }
                            </MyText>
                          </MyText>
                        </View>
                        <BtnStyle
                          title="Собрать"
                          color={tasksGreen}
                          style={{ width: state.wDisplay * 0.4 }}
                          onPress={completeAgregateBtnOne}
                          disabled={
                            state_aggregation.aggregationCollection.group
                              .length !== 0 ||
                            state_aggregation.aggregationCollection.groupParent
                              .length === 0
                          }
                        />
                      </View>
                    </MyText>
                  )}
                </View>
              ) : null}
            </View>
          </View>
        );
      }
    });

    if (queryAggrTypografiya) {
      return (
        <TipografiyaAggrInfo
          setQueryAggrTypografiya={setQueryAggrTypografiya}
        />
      );
    }
    if (query) {
      return (
        <QueryTaskAgregation
          autoScanBuffer={autoScanBuffer}
          setQuery={setQuery}
          autoFlag={autoFlag}
          task={task}
          setLoadingPage={setLoadingPage}
          setAutoFlag={setAutoFlag}
          serialization={serialization}
        />
      );
    }
    if (queryNoComplete) {
      const levelIncompleteInfo = `${state_aggregation.aggregation_counter} из ${state_aggregation.aggregationCollection?.size}`;
      return (
        <ModalUI_noAbs_v1
          text={formatIncompleteParentAggregateModalText(levelIncompleteInfo)}
          ok={() => completeAggrigateNoComplect(undefined)}
          cancel={() => setQueryNoComplete(false)}
          textOk="Собрать"
          textCancel="Вернуться"
        />
      );
    }
    if (queryNoCompleteParent) {
      const parentIncompleteInfo = `${
        state_aggregation.aggregationCollection?.groupParent.length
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
              state_aggregation.aggregationActive.activeLvl,
            )
          }
          cancel={closedParentNoComplete}
          textOk="Собрать"
          textCancel="Вернуться"
        />
      );
    }
    if (closedModalFlag && loadingPage) {
      return <ClosedModal />;
    }
    if (queryClosed) {
      return (
        <ModalExitSerialization
          interruptTask={interruptTask}
          setQueryClosed={setQueryClosed}
        />
      );
    }
    if (loadingPage && !queryNoComplete) {
      return (
        <View style={PublicCss.styles.containerAgregation}>
          {!state_aggregation.modal_printer_flag ? (
            <View style={PublicCss.styles.btnContainer_sb}>
              {!inWork ? (
                <BtnStyle
                  title="Завершить"
                  style={{ width: state.wDisplay * 0.4 }}
                  onPress={() => setClosedModalFlag(true)}
                  color={tasksGreen}
                  disabled={state.visibleSetting}
                />
              ) : (
                <BtnStyle
                  title="Завершить"
                  style={{ width: state.wDisplay * 0.4 }}
                  onPress={disableClosedTask}
                  color="#c9c0c0"
                  disabled={state.visibleSetting}
                />
              )}
              <BtnStyle
                title="Прервать"
                style={{ width: state.wDisplay * 0.4 }}
                onPress={() => setQueryClosed(true)}
                disabled={state.visibleSetting}
              />
            </View>
          ) : (
            <View style={PublicCss.styles.btnContainer_sb}>
              <BtnTimer
                title="Вернуться"
                onPress={() =>
                  state_aggregation.setParameters('modal_printer_flag', false)
                }
                time={15}
              />
            </View>
          )}

          {state_aggregation.aggregationActive?.yes &&
          JSON.stringify(task.dimensions) !== '{}' ? (
            <ModeAggregatePrinter height={state.hDisplay * 0.5} />
          ) : null}

          <View style={styles.containerSerializationTaskNumber}>
            <View style={{ width: '50%', flexDirection: 'row' }}>
              <Text
                style={{
                  color: !async_state.black_theme ? blackBack : whiteBack,
                  fontSize: 15,
                }}
              >
                Задание:
              </Text>
              <Text
                style={{
                  color: !async_state.black_theme ? blackBack : whiteBack,
                  fontSize: 15,
                }}
              >
                {task.taskid}
              </Text>
            </View>

            <View style={{ width: '50%', flexDirection: 'row' }}>
              <MyText
                style={{
                  color: !async_state.black_theme ? blackBack : whiteBack,
                  fontSize: 14,
                }}
              >
                GTIN:
              </MyText>
              <MyText
                style={{
                  color: !async_state.black_theme ? blackBack : whiteBack,
                  fontSize: 14,
                }}
              >
                {task.product.gtin}
              </MyText>
            </View>
          </View>
          {state_aggregation.modal_printer_flag ? (
            <ModalPrinting
              lvl={state_aggregation.aggregationActive.activeLvl}
              completePrinting={completePrinting}
            />
          ) : (
            <>
              {async_state.scan_camera ? (
                <>
                  {loadingPage ? (
                    <QRScan
                      scanFunc={
                        useArrayCameraSerialization
                          ? onArraySerializationScan
                          : serialization
                      }
                      color={clsBarcodeColor}
                      arrayScanDispatch={useArrayCameraSerialization}
                      onArrayCodeLost={
                        useArrayCameraSerialization
                          ? onArraySerializationLost
                          : undefined
                      }
                      onArrayCodeTap={
                        useArrayCameraSerialization
                          ? onArraySerializationTap
                          : undefined
                      }
                      getOverlayPresentation={
                        useArrayCameraSerialization
                          ? getArraySerializationOverlay
                          : undefined
                      }
                      overlayPresentationRevision={arrayOverlayRevision}
                      forceSingleScan={
                        async_state.array_scan_camera &&
                        !useArrayCameraSerialization
                      }
                    >
                      <SerialisationInfo />
                    </QRScan>
                  ) : null}
                </>
              ) : (
                <View>
                  <BroadcastReceiverScaner scanFunc={serialization} />
                  <SerialisationInfo />
                </View>
              )}
            </>
          )}
        </View>
      );
    }
  },
);

const styles = StyleSheet.create({
  containerSerialization: {
    flex: 1,
    width: '100%',
    marginTop: '5%',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonContainerSerialization: {
    flexDirection: 'row',
    gap: 100,
    justifyContent: 'space-between',
  },
  containerSerializationTaskNumber: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: '2%',
  },
  containerSerializationNameContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  containerSerializationName: {
    fontSize: 17,
    textAlign: 'center',
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 2,
    borderRadius: 8,
  },
  containerSerializationVerificationAndDefects: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  containerSerializationVerification: {
    width: state.wDisplay * 0.45,
  },
  containerSerializationDefects: {
    width: state.wDisplay * 0.45,
    marginTop: 1,
  },
  scanMessage: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    padding: 5,
    borderRadius: 8,
    height: 50,
    width: state.wDisplay * 0.96,
  },
  taskSerializationText: {
    backgroundColor: async_state.scan_camera ? '#00000030' : 'none',
    borderRadius: 8,
    fontSize: 16,
  },
  taskSerializationTextAmount: {
    color: tasksGreen,
    fontSize: 22,
    fontWeight: 'bold',
  },
  taskSerializationVerificationText: {
    fontSize: PublicCss.fs5,
    color: tasksGreen,
  },
  taskSerializationDefectsText: {
    color: error,
    fontSize: PublicCss.fs5,
  },
  containerInfo: {
    height: '80%',
    justifyContent: 'space-between',
  },
  msgCls: {
    color: 'black',
  },
  modalContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 50,
  },
});
