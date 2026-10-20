const GS = '\x1D';

jest.mock('mobx-react-lite', () => ({
  observer: component => component,
}));
jest.mock('mobx', () => ({
  makeAutoObservable: jest.fn(),
  toJS: value => value,
  runInAction: callback => callback(),
}));
jest.mock('../service/api/api.request', () => ({
  updateTask: jest.fn(),
  getTask: jest.fn(),
  dmInfo: jest.fn(),
  postDM: jest.fn(),
}));
jest.mock('../service/state/state', () => ({
  typography_sets: false,
  scan_allowed: true,
  visibleSetting: false,
  wDisplay: 400,
  hDisplay: 800,
  setParameters: jest.fn(),
  setScanAllowed: jest.fn(),
  setStatusBar: jest.fn(),
  setParamrtersRetry: jest.fn(),
  visibleMessageServer: jest.fn(),
}));
jest.mock('../service/state/async_state', () => ({
  aggr_tipografiya: false,
  scan_camera: false,
  control_print_aggregation: false,
}));
jest.mock('../service/state/state_aggregation', () => ({
  modal_printer_flag: false,
  aggregationBuildTargetLevel: null,
  aggregationBuildActiveLvl: 0,
  structure_list_aggregation: [],
  aggregationCollection: {
    level: 0,
    task: 14,
    groupParent: [],
  },
  isParallelBuildActive: jest.fn(() => false),
  setParameters: jest.fn(),
  setCompleteSizeAggregation: jest.fn(),
  setAggregationBuildActiveLvl: jest.fn(),
  resetAggregationBuildMode: jest.fn(),
  setModalPrinterFlag: jest.fn(),
  addDMGroup: jest.fn(),
}));
jest.mock('../service/state/state_scan_code', () => ({
  checkDmCode: jest.fn(() => ({
    dm: '010766558500219621SERIAL',
    gtin: '07665585002196',
    tail: `${GS}93ABCD`,
    isDM: true,
  })),
}));
jest.mock('../service/state/state_debug', () => ({
  addRowDebugAction: jest.fn(),
}));
jest.mock('../service/state/audio_state', () => ({
  soundError: jest.fn(),
  soundSeccess: jest.fn(),
}));
jest.mock('../scanning/BroadcastReceiverScaner', () => {
  const React = require('react');
  return {
    BroadcastReceiverScaner: props =>
      React.createElement('BroadcastReceiverScaner', props),
  };
});
jest.mock('../scanning/QRScan', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../UI/MyText', () => ({
  MyText: () => null,
}));
jest.mock('./SetInfo', () => ({
  SetsInfo: () => null,
}));
jest.mock('../agregation/ModalPrinting', () => ({
  ModalPrinting: () => null,
}));
jest.mock('../agregation/ModeAggregatePrinter', () => ({
  ModeAggregatePrinter: () => null,
}));
jest.mock('../UI/buttons/BtnStyle', () => ({
  BtnStyle: () => null,
}));
jest.mock('../UI/BackHandlerComponent', () => ({
  BackHandlerComponent: () => null,
}));
jest.mock('../agregation/TipografiyaAggrInfo', () => ({
  TipografiyaAggrInfo: () => null,
}));
jest.mock('../UI/modal/ModalUI_noAbs_v1', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../agregation/parallelBuildAfterUnit', () => ({
  runParallelBuildAfterUnit: jest.fn(),
}));
jest.mock('../agregation/aggregationBuild.utils', () => ({
  formatIncompleteParentAggregateModalText: value => value,
  getStructureByLevel: jest.fn(),
}));
jest.mock('../../style/PublicCss', () => ({
  styles: {},
}));
jest.mock('../../style/var_style', () => ({
  error: 'red',
  tasksGreen: 'green',
}));

import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import apiRequest from '../service/api/api.request';
import state from '../service/state/state';
import stateAggregation from '../service/state/state_aggregation';
import stateSets from '../service/state/state_sets';
import SetNew from './SetNew';

const renderSetNew = async () => {
  let renderer;
  await act(async () => {
    renderer = TestRenderer.create(<SetNew setNewSet={jest.fn()} />);
  });
  return renderer.root.findByType('BroadcastReceiverScaner').props.scanFunc;
};

describe('SetNew: весовой payload типографского DM', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    state.typography_sets = false;
    state.scan_allowed = true;
    stateSets.type_sets = 'new';
    stateSets.setCollection = {
      task: 14,
      counter: 0,
      size: 10,
      set: [
        {
          gtin: '07665585002196',
          amount: 2,
          data: [],
          collected: false,
        },
      ],
    };
  });

  it('передаёт integer grams и полный dm_tail в postDM', async () => {
    apiRequest.dmInfo.mockResolvedValue({});
    apiRequest.postDM.mockImplementation(async payload => ({
      ...payload,
      status: 80,
      aggregate: null,
    }));
    const scan = await renderSetNew();
    state.typography_sets = true;
    const dm = '010766558500219621SERIAL';
    const tail = `${GS}93ABCD${GS}3105001200${GS}91WXYZ`;

    await act(async () => {
      await scan({ dm, tail, all_dm: `${dm}${tail}` });
    });

    expect(apiRequest.postDM).toHaveBeenCalledWith(
      expect.objectContaining({
        dm,
        weight: 12,
        dm_tail: `93ABCD${GS}3105001200${GS}91WXYZ`,
      }),
    );
    expect(stateAggregation.addDMGroup).toHaveBeenCalledWith(
      {
        dm,
        new: true,
        check: true,
        weight: 12,
      },
      tail,
    );
  });

  it('не вызывает API для невалидного весового AI', async () => {
    const scan = await renderSetNew();
    const tail = `${GS}3104001231`;

    await act(async () => {
      await scan({ dm: 'DM-1', tail, all_dm: `DM-1${tail}` });
    });

    expect(apiRequest.dmInfo).not.toHaveBeenCalled();
    expect(apiRequest.postDM).not.toHaveBeenCalled();
  });

  it('протягивает tail и валидный backend weight через state_sets в addDMGroup', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      dm: 'DM-1',
      gtin: '07665585002196',
      status: 60,
      aggregate: null,
      weight: 725,
    });
    const scan = await renderSetNew();
    const tail = `${GS}17271231${GS}93ABCD`;

    await act(async () => {
      await scan({ dm: 'DM-1', tail, all_dm: `DM-1${tail}` });
    });

    expect(stateSets.setCollection.set[0].data).toEqual([
      { dm: 'DM-1', tail, weight: 725 },
    ]);
    expect(stateAggregation.addDMGroup).toHaveBeenCalledWith(
      { dm: 'DM-1', new: true, check: true, weight: 725 },
      tail,
    );
  });

  it('не подменяет неизвестный backend weight нулём', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      dm: 'DM-2',
      gtin: '07665585002196',
      status: 60,
      aggregate: null,
      weight: null,
    });
    const scan = await renderSetNew();
    const tail = `${GS}17271231${GS}93EFGH`;

    await act(async () => {
      await scan({ dm: 'DM-2', tail, all_dm: `DM-2${tail}` });
    });

    expect(stateSets.setCollection.set[0].data).toEqual([
      { dm: 'DM-2', tail },
    ]);
    expect(stateAggregation.addDMGroup).toHaveBeenCalledWith(
      { dm: 'DM-2', new: true, check: true },
      tail,
    );
  });
});
