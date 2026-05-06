import { makeAutoObservable } from 'mobx';
import apiRequest from '../service/api/api.request';
class stateDebug {
  constructor() {
    makeAutoObservable(this);
  }

  auto_scan_debug = true; // dev режим который перехватывает сканирование и берёт коды из массивов
  typeBD = 'arrayDebugBDDMC'; // arrayDebugBDDMC - база сервера DMC, arrayDebug1C - фейковая бд 1с
  test_taskid = '';
  lvl_auto_scan = 0; //
  type_code_auto_scan = 'd'; // d - штучные коды, a - коды агрегатов
  number_scan_code = 0;

  setParameter = (name, value) => {
    this[name] = value;
  };

  scanTestCode = (array, level, bollean) => {
    const codeID = this[array].find(
      el => el.level === Number(level) && el.active && el.aggregate === bollean,
    );
    if (codeID) {
      codeID.active = false;
      return codeID.code;
    }
  };

  arrayDebugBDDMC = {
    d: null, // массив кодов штучных
    a: null, // массив кодов агрегатов
  };

  getListTestDM = async () => {
    const codeList = await apiRequest.allDMinTask(this.test_taskid);
    if (codeList) {
      this.arrayDebugBDDMC.d = codeList;
    }
  };

  getListTestDMAggr = async () => {
    const codeList = await apiRequest.getAllAggregatesInTask(this.test_taskid);
    if (codeList) {
      this.arrayDebugBDDMC.a = codeList;
    }
  };

  getCodeInBD = async isAggregate => {
    if (!isAggregate) {
      if (this.arrayDebugBDDMC.d === null) {
        await this.getListTestDM();
      }
      const codeID = this.arrayDebugBDDMC.d[this.number_scan_code];
      this.number_scan_code++;
      if (codeID?.dm) {
        return codeID.dm;
      }
    }
    if (isAggregate) {
      if (this.arrayDebugBDDMC.a === null) {
        await this.getListTestDMAggr();
      }
      const codeID = this.arrayDebugBDDMC.a[this.number_scan_code];
      this.number_scan_code++;
      if (codeID?.unit_id) {
        return codeID.unit_id;
      }
    }
  };

  arrayDebug1C = [
    {
      code: '02034110024588170011102266PpHEKkH',
      level: 2,
      active: true,
      aggregate: true,
    },
    {
      code: '02034110024588170011102266PpHEKkH',
      level: 2,
      active: true,
      aggregate: true,
    },
    {
      code: '02034110024588170011102266PpHEKkH',
      level: 2,
      active: true,
      aggregate: true,
    },
    {
      code: '02034110024588170011102266PpHEKkH',
      level: 2,
      active: true,
      aggregate: true,
    },
    {
      code: '02034110024588170011102266PpHEKkH',
      level: 2,
      active: true,
      aggregate: true,
    },
    { code: '174185296300135407', level: 1, active: true, aggregate: true },
    { code: '174185296300135414', level: 1, active: true, aggregate: true },
    { code: '174185296300135421', level: 1, active: true, aggregate: true },
    { code: '174185296300135438', level: 1, active: true, aggregate: true },
    {
      code: '01034110024588170011802268C6s4wGx',
      level: 1,
      active: true,
      aggregate: true,
    },
    {
      code: '0103411002458817001180226CYLFkmhi',
      level: 1,
      active: true,
      aggregate: true,
    },
    {
      code: '0103411002458817001180226GWEL3Tig',
      level: 1,
      active: true,
      aggregate: true,
    },
    {
      code: '01034110024588170011802266fzoCXLy',
      level: 1,
      active: true,
      aggregate: true,
    },

    { code: '00174185296300053985', level: 1, active: true, aggregate: true },
    { code: '00174185296300053992', level: 1, active: true, aggregate: true },
    { code: '00174185296300054005', level: 1, active: true, aggregate: true },
    { code: '00174185296300054012', level: 1, active: true, aggregate: true },
    { code: '00174185296300054029', level: 1, active: true, aggregate: true },
    { code: '00174185296300054036', level: 1, active: true, aggregate: true },
    { code: '00174185296300053978', level: 1, active: true, aggregate: true },
    {
      code: '074185296300899272',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '074185296300899227',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '00034110024588170011802262nQmtRny',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '000341100245881700118022636jE7UDB',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '000341100245881700118022636nNYCFK',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '00034110024588170011802264geMpS6g',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '00034110024588170011802265t9eheEX',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '00034110024588170011802262EWX3Cas',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '0103411002458824215!hgjXaRuxMQI',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '0103411002458824215%b9Xs?LNScsS',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '0103411002458824215&_s?0bGj/aS0',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: "0103411002458824215:TVOIQD'cauW",
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '0103411002458824215:xKlfSzlU64f',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: "0103411002458824215'W,xqN/Sp*uR ",
      level: 0,
      active: true,
      aggregate: true,
    },
    { code: '00074185296300333011', level: 0, active: true, aggregate: true },
    {
      code: '0103665585002190215sk0xHXktpZDB',
      level: 0,
      active: true,
      aggregate: true,
    },
    {
      code: '0103665585002299215xlJeHZ*VergT',
      level: 0,
      active: true,
      aggregate: true,
    },

    {
      code: '0103665585002190215SrOGUsJJyRcq',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '0103665585002190215V4vaE2cd5HJY',
      level: 0,
      active: true,
      aggregate: false,
    },

    {
      code: '010341100245881721543rX7.u!9113',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '010341100245881721543rX7.u!9000',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '010341100245881721543rX7.u!9fT=',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '010341100245881721544:JIWZU_BHb',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '010341100245881721546ZI)9eOqAze',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '010341100245881721541Wqv<MLMmJT',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '0103411002458817215;TBdAaRNjY:A',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '0103411002458817215;VgRwqmiJ37%',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '0103411002458817215;ZumCqEsFW%K',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '0103411002458817215?I?9BYBWrFK*',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '0103411002458817215?NtYculBfhRs',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '0103411002458817215?OBR=CEChR(0',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '0103411002458817215?Wm(RI,.Y-!,',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: '0103411002458817215?yBSYrrnZjiW',
      level: 0,
      active: true,
      aggregate: false,
    },
    {
      code: "0103411002458817215;O.B!DbGS>'C",
      level: 0,
      active: true,
      aggregate: false,
    },
  ];
}

export default new stateDebug();
