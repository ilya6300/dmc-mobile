import { View, Text, ScrollView } from 'react-native';
import React, { use, useEffect, useLayoutEffect, useState } from 'react';
import PublicCss from '../../style/PublicCss';
import QRScan from '../scanning/QRScan';
import { BroadcastReceiverScaner } from '../scanning/BroadcastReceiverScaner';
import { GrayInfo } from '../UI/GrayInfo';
import async_state from '../service/state/async_state';
import apiRequest from '../service/api/api.request';
import state_aggregation from '../service/state/state_aggregation';
import { observer } from 'mobx-react-lite';
import { error, tasksGreen } from '../../style/var_style';
import state from '../service/state/state';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { BackHandlerComponent } from '../UI/BackHandlerComponent';

export const CheckAttach = observer(() => {
  // let state_aggregation.parent_check_aggr_attach= '';
  const [status, setStatus] = useState('check'); // check - Идёт проверка, error - не найден код, ok - код найден
  const [dimensions, setDimensions] = useState(null);
  const [dimensionLevel, setDimensionLevel] = useState(null);
  class renderObject {
    constructor(id, data, visible, name) {
      this.id = id;
      this.data = data;
      this.cls = '';
      this.visible = visible;
      this.name = name;
    }
  }
  const [listRender, setListRender] = useState(null);
  const [checkDMFlag, setCheckDMFlag] = useState(0);
  const [indx, setIndx] = useState(12);

  const [render, setRender] = useState(false);
  const [_dm, setDM] = useState(null);
  const [messageResult, setMessageResult] = useState('');

  useLayoutEffect(() => {
    resetComponent();
  }, []);

  useEffect(() => {
    if (checkDMFlag === 0) return;
    const levelAggrID = dimensions.find(
      d => d.level === state_aggregation.parent_level_check_aggr_attach,
    );

    const sscc =
      state_aggregation.reg_x_sscc18.test(listRender[0].data) ||
      state_aggregation.reg_x_sscc20.test(listRender[0].data);
    if (
      !sscc
        ? state_aggregation.parent_check_aggr_attach === listRender[0].data
        : state_aggregation.parent_check_aggr_attach ===
            `00${listRender[0].data}` ||
          state_aggregation.parent_check_aggr_attach ===
            listRender[0].data.replace(/^00/g, '')
    ) {
      setMessageResult('Код найден в текущем агрегате');
      setStatus('ok');
      setIndx(12);
      return;
    }

    if (
      state_aggregation.parent_check_aggr_attach === null ||
      state_aggregation.parent_check_aggr_attach === '' ||
      !state_aggregation.parent_check_aggr_attach ||
      (levelAggrID?.level === dimensionLevel &&
        state_aggregation.parent_check_aggr_attach !== listRender[0].data)
    ) {
      setStatus('error');
      setMessageResult('Код НЕ найден в текущем агрегате');
      setIndx(12);
      return;
    } else {
      joinRenderAggr(state_aggregation.parent_check_aggr_attach);
    }
  }, [checkDMFlag]);

  const createRender = (dm, name) => {
    let dataList = [];
    // let indx = 0;
    for (let i = 0; i <= 12; i++) {
      const newRenderObject = new renderObject(
        i,
        i !== 0 ? '' : dm,
        i !== 0 ? false : true,
        i !== 0 ? '' : name,
      );
      dataList = [...dataList, newRenderObject];
      state_aggregation.setParameters('parent_check_aggr_attach', dm);
    }
    setListRender(dataList);
  };

  const startRender = async dm => {
    try {
      const resAggr = await apiRequest.getAggregationID(dm.dm);
      if (resAggr) {
        if (resAggr.status < 30) {
          state.visibleMessageServer(
            true,
            'Код не верифицирован, вложений у него быть не может',
          );
          return;
        }
        if (resAggr.status === 50) {
          state.visibleMessageServer(
            true,
            'Код отбракован, вложений у него быть не может',
          );
          return;
        }
        const resTask = await apiRequest.getTask(resAggr.taskid);
        if (resTask) {
          let dataDimensions = [];
          for (let key in resTask.dimensions) {
            dataDimensions = [
              ...dataDimensions,
              { level: Number(key), name: resTask.dimensions[key].name },
            ];
          }
          setDimensions(dataDimensions);
          if (dataDimensions) {
            const aggrLevel = dataDimensions.find(
              d => d.level === resAggr.level,
            );
            if (aggrLevel) {
              setDimensionLevel(aggrLevel.level);
              state_aggregation.setParameters('aggr_check_attach_start', false);
              createRender(dm.dm, aggrLevel.name);
            }
          }
        }
      } else {
        state.visibleMessageServer(
          true,
          'Вы отсканировали не код агрегата, не найден в БД',
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const updateListRender = (dm, name) => {
    setListRender(listRender =>
      listRender.map(d => {
        if (indx === d.id) {
          d.data = dm?.dm ? dm?.dm : dm?.unit_id;
          d.visible = true;
          d.name = name;
          return d;
        } else if (indx - 1 === d.id) {
          d.data = '|';
          d.visible = true;
          return d;
        }
        return d;
      }),
    );

    if (dm.aggregate) {
      state_aggregation.setParameters('parent_check_aggr_attach', dm.aggregate);
    } else if (dm.parent_id) {
      state_aggregation.setParameters('parent_check_aggr_attach', dm.parent_id);
    } else {
      state_aggregation.setParameters('parent_check_aggr_attach', null);
    }
    state_aggregation.setParameters('parent_level_check_aggr_attach', dm.level);
    setIndx(indx - 2);
    return true;
  };

  const joinRenderDM = async dm => {
    try {
      const resDM = await apiRequest.dmInfo(dm.dm);
      if (resDM && JSON.stringify(resDM) !== '{}') {
        updateListRender(resDM, 'КМ');
        setCheckDMFlag(checkDMFlag + 1);
      } else {
        state.visibleMessageServer(
          true,
          'Вы отсканировали не штучную марку или КМ не найден в БД',
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const joinRenderAggr = async dm => {
    try {
      const resAggr = await apiRequest.getAggregationID(dm);
      if (resAggr) {
        const dimensionsID = dimensions.find(d => d.level === resAggr.level);
        if (dimensionsID) {
          updateListRender(resAggr, dimensionsID.name);
          setCheckDMFlag(checkDMFlag + 1);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const checkDM = dm => {
    setMessageResult('');
    setDM(dm);
    if (state_aggregation.parent_check_aggr_attach !== '') {
      setIndx(12);
      setListRender(itemRennder =>
        itemRennder.map(item => {
          if (item.id !== 0) {
            item.data = '';
            item.visible = false;
            item.name = '';
          }
          return item;
        }),
      );
    }
    setRender(true);
  };

  useEffect(() => {
    if (dimensions === null) {
      startRender(_dm);
    } else {
      joinRenderDM(_dm);
    }
    setRender(false);
  }, [render === true]);

  const resetComponent = () => {
    setStatus('check');
    setDimensions(null);
    setCheckDMFlag(0);
    setListRender(null);
    state_aggregation.setParameters('aggr_check_attach_start', true);
    state_aggregation.setParameters('list_check_aggr_attach', null); // ?
    state_aggregation.setParameters('parent_check_aggr_attach', '');
  };

  const calculationHeigth = h => {
    const length = listRender.filter(l => l.data === '|');
    if (length.length === 0) return;

    return length, h / length.length;
  };

  const ResultComponent = () => {
    if (status === 'ok') {
      return (
        <Text style={{ color: tasksGreen, fontSize: 24 }}>{messageResult}</Text>
      );
    }
    if (status === 'error') {
      return (
        <Text
          style={{
            color: error,
            fontSize: listRender.filter(lf => lf.visible).length > 6 ? 18 : 24,
          }}
        >
          {messageResult}
        </Text>
      );
    }
  };

  const AgregateInfo = () => {
    if (state_aggregation.aggr_check_attach_start) {
      return (
        <GrayInfo text="Отсканируйте код агрегата, а затем штучный. Чтобы проверить, находится ли код в текущем агрегате" />
      );
    }
    if (!state_aggregation.aggr_check_attach_start && listRender !== null) {
      return (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View style={PublicCss.styles.heightContainerSb}>
            {listRender
              .filter(lf => lf.visible)
              .map(l => (
                <View key={l.id}>
                  {l.name !== '' ? (
                    <Text
                      style={[
                        PublicCss.styles.backgroundTextMin,
                        {
                          fontSize: l.data === '|' ? 40 : 16,
                          flexShrink: 1,
                          lineHeight:
                            l.data === '|'
                              ? calculationHeigth(state.wDisplay * 0.12)
                              : calculationHeigth(40),
                        },
                      ]}
                      numberOfLines={2}
                      ellipsizeMode="tail"
                    >
                      {l.name}
                    </Text>
                ) : (
                  <></>
                )}

                {l.data === '|' && status === 'check' ? (
                  <Text
                    style={[
                      PublicCss.styles.backgroundTextMin,
                      {
                        fontSize: 40,
                        lineHeight:
                          l.data === '|'
                            ? calculationHeigth(state.wDisplay * 0.12)
                            : calculationHeigth(22),
                      },
                    ]}
                  >
                    {l.data}
                  </Text>
                ) : l.data === '|' && status === 'error' ? (
                  <Text
                    style={[
                      PublicCss.styles.backgroundTextMin,
                      {
                        color: error,
                        fontSize: 40,
                        lineHeight:
                          l.data === '|'
                            ? calculationHeigth(
                                (state.hDisplay * 0.3) /
                                  listRender.filter(lf => lf.visible).length,
                              )
                            : calculationHeigth(22),
                      },
                    ]}
                  >
                    {l.data}
                  </Text>
                ) : l.data === '|' && status === 'ok' ? (
                  <Text
                    style={[
                      ,
                      {
                        color: tasksGreen,
                        fontSize: 40,
                        lineHeight:
                          l.data === '|'
                            ? calculationHeigth(state.wDisplay * 0.12)
                            : calculationHeigth(22),
                      },
                    ]}
                  >
                    {l.data}
                  </Text>
                ) : (
                  <Text
                    style={[
                      PublicCss.styles.backgroundTextMin,
                      {
                        fontSize:
                          listRender.filter(lf => lf.visible).length > 6
                            ? 13
                            : 16,
                        // lineHeight: l.data === '|' ? 12 : 22,
                        color:
                          status === 'error' && l.data !== listRender[0].data
                            ? error
                            : status === 'ok' && l.data !== listRender[0].data
                            ? tasksGreen
                            : 'none',
                      },
                    ]}
                  >
                    {l.data}
                  </Text>
                )}
                {/* <Text
                  style={{ fontSize: 16, lineHeight: l.data === '|' ? 12 : 22 }}
                >
                  {l.data}
                </Text> */}
              </View>
            ))}
          {!listRender[12].visible ? (
            <GrayInfo
              text={`Отсканируйте код штучной марки, чтобы проверить её наличие в агрегате ${listRender[0].data}`}
            />
          ) : (
            <></>
          )}

          {/* <GrayInfo
            text={`Отсканируйте код штучной марки, чтобы проверить её наличие в палеет ${listRender[0].data}`}
          /> */}
          </View>
        </ScrollView>
      );
    }
  };

  return (
    <View style={PublicCss.styles.containerAgregation}>
      <BackHandlerComponent />
      {/* <Button title="Сброс" onPress={resetComponent} /> */}
      <BtnStyle
        title="Сброс"
        style={{ width: state.wDisplay * 0.4 }}
        onPress={resetComponent}
      />
      {async_state.scan_camera ? (
        <QRScan scanFunc={checkDM}>
          <AgregateInfo />
        </QRScan>
      ) : (
        <>
          <BroadcastReceiverScaner scanFunc={checkDM} />
          <AgregateInfo />
        </>
      )}
      <ResultComponent />
    </View>
  );
});
