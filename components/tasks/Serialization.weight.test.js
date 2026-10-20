const GS = '\x1D';

jest.mock('mobx-react-lite', () => ({
  observer: component => component,
}));
jest.mock('../service/api/api.request', () => ({
  updateTask: jest.fn(),
  dmInfo: jest.fn(),
  postDM: jest.fn(),
  patchDM: jest.fn(),
  getAggregationID: jest.fn(),
}));
jest.mock('../service/state/async_state', () => ({
  aggr_tipografiya: false,
  auto_task_complite: false,
  control_print_aggregation: false,
  scan_camera: false,
}));
jest.mock('../service/state/state', () => ({
  scan_allowed: true,
  count_verification: 0,
  visibleSetting: false,
  wDisplay: 400,
  hDisplay: 800,
  setScanAllowed: jest.fn(),
  visibleMessageServer: jest.fn(),
  writeScanMessage: jest.fn(),
  setParamrtersRetry: jest.fn(),
  setStatusBar: jest.fn(),
  readCounterVerification: jest.fn(),
  checkLifeCode: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../service/state/state_aggregation', () => ({
  aggregationActive: { yes: false, level: 0, activeLvl: 0 },
  aggregationCollection: {
    group: [],
    groupParent: [],
    size: 10,
  },
  structure_list_aggregation: [{ size: 10 }],
  aggregation_counter: 0,
  aggregation_counter_parent: 0,
  modal_printer_flag: false,
  addDMGroup: jest.fn(),
  addDMGroupParent: jest.fn(),
  printCodeAggregation: jest.fn(),
  nextAggregation: jest.fn(),
  setParameters: jest.fn(),
  setModalPrinterFlag: jest.fn(),
  resetaggregationCollection: jest.fn(),
  clearGroupAggregationParent: jest.fn(),
  updateActiveLvlAggrSer: jest.fn(),
  setTypeAggregation: jest.fn(),
  getDimensions: jest.fn(),
  resetAggregationBuildMode: jest.fn(),
}));
jest.mock('../service/state/state_scan_code', () => ({
  type_tipografiya: {},
  checkDmCode: jest.fn(() => ({
    dm: '010766558500219621SERIAL',
    gtin: '07665585002196',
    tail: `${GS}93ABCD`,
    isDM: true,
  })),
}));
jest.mock('../service/state/audio_state', () => ({
  soundSeccess: jest.fn(),
  soundError: jest.fn(),
}));
jest.mock('../service/state/state_debug', () => ({
  addRowDebugAction: jest.fn(),
}));
jest.mock('../service/state/state_status', () => ({
  status_dm: { error: false, message: '' },
  writeErrorCode: jest.fn(),
}));
jest.mock('../agregation/check.dm', () => ({
  checkResultCodeDM: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../service/utils/data.utils', () => ({}));
jest.mock('../service/utils/task.utils', () => ({}));
jest.mock('../service/utils/text.utils', () => ({
  truncateText: value => value,
  TEXT_LIMIT: { INLINE: 20 },
}));
jest.mock('../scanning/QueryTaskAgregation', () => {
  const React = require('react');
  return {
    QueryTaskAgregation: props =>
      React.createElement('QueryTaskAgregation', props),
  };
});
jest.mock('../scanning/QRScan', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../scanning/BroadcastReceiverScaner', () => ({
  BroadcastReceiverScaner: () => null,
}));
jest.mock('../agregation/ModalPrinting', () => ({
  ModalPrinting: () => null,
}));
jest.mock('../UI/BackHandlerComponent', () => ({
  BackHandlerComponent: () => null,
}));
jest.mock('../UI/GrayInfo', () => ({
  GrayInfo: () => null,
}));
jest.mock('../agregation/ModeAggregatePrinter', () => ({
  ModeAggregatePrinter: () => null,
}));
jest.mock('../agregation/TipografiyaAggrInfo', () => ({
  TipografiyaAggrInfo: () => null,
}));
jest.mock('../UI/buttons/BtnStyle', () => ({
  BtnStyle: () => null,
}));
jest.mock('../UI/buttons/BtnTimer', () => ({
  BtnTimer: () => null,
}));
jest.mock('../UI/MyText', () => ({
  MyText: () => null,
}));
jest.mock('../UI/modal/ModalUI_noAbs_v1', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('../agregation/aggregationBuild.utils', () => ({
  formatIncompleteParentAggregateModalText: value => value,
  getStructureByLevel: jest.fn(),
}));
jest.mock('../../style/PublicCss', () => ({
  styles: {},
  fs5: 20,
}));
jest.mock('../../style/var_style', () => ({
  blackBack: 'black',
  error: 'red',
  tasksGreen: 'green',
  whiteBack: 'white',
}));

import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import apiRequest from '../service/api/api.request';
import audio_state from '../service/state/audio_state';
import state from '../service/state/state';
import state_aggregation from '../service/state/state_aggregation';
import state_status from '../service/state/state_status';
import { Serialization } from './Serialization';

const task = {
  taskid: 14,
  status: 6,
  amount: 10,
  use_printed_dm: false,
  count: { verified: 0, defects: 0 },
  dimensions: { '0': { size: 10 } },
  product: {
    gtin: '07665585002196',
    pg_name: 'milk',
    name: 'Молоко',
    crpt_template_idx: 20,
  },
};

const renderSerialization = async taskOverrides => {
  let renderer;
  await act(async () => {
    renderer = TestRenderer.create(
      <Serialization
        task={{ ...task, ...taskOverrides }}
        setSerialization={jest.fn()}
        autoFlag={false}
        autoScanBuffer={null}
        setAutoFlag={jest.fn()}
        setAutoOpenTask={jest.fn()}
      />,
    );
  });
  return {
    renderer,
    serialization: renderer.root.findByType('QueryTaskAgregation').props
      .serialization,
  };
};

describe('Serialization: весовой GS1 payload', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    state.scan_allowed = true;
    state.count_verification = 0;
    state_status.status_dm.error = false;
    state_aggregation.aggregationActive.yes = false;
    state_aggregation.aggregationCollection.group = [];
    state_aggregation.addDMGroup.mockResolvedValue(true);
    state_aggregation.printCodeAggregation.mockResolvedValue(true);
    apiRequest.patchDM.mockResolvedValue(200);
  });

  it('POST передаёт integer grams и полный dm_tail', async () => {
    apiRequest.dmInfo.mockResolvedValue({});
    apiRequest.postDM.mockImplementation(async payload => payload);
    const { serialization } = await renderSerialization({
      use_printed_dm: true,
    });
    const dm = '010766558500219621SERIAL';
    const tail = `${GS}93ABCD${GS}3104001230${GS}91WXYZ`;

    await act(async () => {
      await serialization({ dm, tail, all_dm: `${dm}${tail}` });
    });

    expect(apiRequest.postDM).toHaveBeenCalledWith(
      expect.objectContaining({
        dm,
        weight: 123,
        dm_tail: `93ABCD${GS}3104001230${GS}91WXYZ`,
      }),
    );
  });

  it('PATCH передаёт integer grams и полный dm_tail', async () => {
    apiRequest.dmInfo.mockResolvedValue({
      dm: 'DM-1',
      status: 20,
      aggregate: null,
      emission_date: '2026-01-01',
    });
    const { serialization } = await renderSerialization();
    const tail = `${GS}91ABCD${GS}3102012340${GS}93WXYZ`;

    await act(async () => {
      await serialization({ dm: 'DM-1', tail, all_dm: `DM-1${tail}` });
    });

    expect(apiRequest.patchDM).toHaveBeenCalledWith(
      'DM-1',
      expect.objectContaining({
        weight: 123400,
        dm_tail: `91ABCD${GS}3102012340${GS}93WXYZ`,
      }),
      'verified',
      task.taskid,
    );
  });

  it('не вызывает API для невалидного веса', async () => {
    const { serialization } = await renderSerialization();
    const tail = `${GS}3105000001${GS}93ABCD`;

    await act(async () => {
      await serialization({ dm: 'DM-1', tail, all_dm: `DM-1${tail}` });
    });

    expect(apiRequest.dmInfo).not.toHaveBeenCalled();
    expect(apiRequest.postDM).not.toHaveBeenCalled();
    expect(apiRequest.patchDM).not.toHaveBeenCalled();
    expect(state_status.writeErrorCode).toHaveBeenCalledWith(12, 'DM-1');
  });

  describe('aggregationActive', () => {
    beforeEach(() => {
      state_aggregation.aggregationActive.yes = true;
      apiRequest.dmInfo.mockResolvedValue({
        dm: 'DM-1',
        status: 20,
        aggregate: null,
        emission_date: '2026-01-01',
        weight: 640,
      });
    });

    it('передаёт backend weight и original tail в addDMGroup', async () => {
      const { serialization } = await renderSerialization();
      const tail = `${GS}17271231${GS}3103000640`;

      await act(async () => {
        await serialization({ dm: 'DM-1', tail, all_dm: `DM-1${tail}` });
      });

      expect(state_aggregation.addDMGroup).toHaveBeenCalledWith(
        {
          dm: 'DM-1',
          check: true,
          weight: 640,
        },
        tail,
      );
      expect(apiRequest.patchDM).toHaveBeenCalled();
    });

    it('не ставит неизвестный backend weight в 0', async () => {
      apiRequest.dmInfo.mockResolvedValue({
        dm: 'DM-2',
        status: 20,
        aggregate: null,
        emission_date: '2026-01-01',
        weight: null,
      });
      const { serialization } = await renderSerialization();
      const tail = `${GS}17271231${GS}93ABCD`;

      await act(async () => {
        await serialization({ dm: 'DM-2', tail, all_dm: `DM-2${tail}` });
      });

      expect(state_aggregation.addDMGroup).toHaveBeenCalledWith(
        {
          dm: 'DM-2',
          check: true,
        },
        tail,
      );
    });

    it('при addDMGroup === false вызывает soundError и не запускает complete-флоу', async () => {
      state_aggregation.addDMGroup.mockResolvedValue(false);
      state_aggregation.aggregationCollection.group = Array.from(
        { length: 10 },
        (_, index) => ({ dm: `FULL-${index}` }),
      );
      const { serialization } = await renderSerialization();
      const tail = `${GS}17271231${GS}3103000640`;

      await act(async () => {
        await serialization({ dm: 'DM-1', tail, all_dm: `DM-1${tail}` });
      });

      expect(apiRequest.patchDM).toHaveBeenCalled();
      expect(state_aggregation.addDMGroup).toHaveBeenCalled();
      expect(audio_state.soundError).toHaveBeenCalledTimes(1);
      expect(state_aggregation.printCodeAggregation).not.toHaveBeenCalled();
      expect(state_aggregation.nextAggregation).not.toHaveBeenCalled();
    });

    it.each([`${GS}3104001231`, `${GS}3105012301`])(
      'invalid AI %s: scanError без complete-флоу агрегата',
      async tail => {
        const { serialization } = await renderSerialization();

        await act(async () => {
          await serialization({ dm: 'DM-INVALID', tail, all_dm: `DM-INVALID${tail}` });
        });

        expect(state_status.writeErrorCode).toHaveBeenCalledWith(
          12,
          'DM-INVALID',
        );
        expect(audio_state.soundError).toHaveBeenCalledTimes(1);
        expect(state_aggregation.printCodeAggregation).not.toHaveBeenCalled();
        expect(state_aggregation.nextAggregation).not.toHaveBeenCalled();
      },
    );
  });
});
