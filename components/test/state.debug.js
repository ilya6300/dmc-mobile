import { makeAutoObservable } from 'mobx';
class stateDebug {
  constructor() {
    makeAutoObservable(this);
  }

  auto_scan_debug = true; // dev режим который перехватывает сканирование и берёт коды из массивов
  lvl_auto_scan = 0; //
  type_code_auto_scan = 'd';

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

  arrayDebug1C = [
    {
      code: '02034110024588170011102266QtFzJCL',
      level: 2,
      active: true,
      aggregate: true,
    },
    {
      code: '02034110024588170011102268UrB4uBH',
      level: 2,
      active: true,
      aggregate: true,
    },
    {
      code: '0203411002458817001110226dmcLBw6A',
      level: 2,
      active: true,
      aggregate: true,
    },
    {
      code: '0203411002458817001110226MZNLqbJA',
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
