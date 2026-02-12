import { makeAutoObservable, runInAction } from 'mobx';
import state_version from '../state/state_version';
// import DMInfo from '../../scanning/DMInfo';
// import { Setting } from '../../setting/Setting';
// import { TaskStart } from '../../tasks/TaskStart';
// import { DefectComponent } from '../../defect/DefectComponent';
// import RePrinting from '../../printing/RePrinting';
// import { AgregationStart } from '../../agregation/AgregationStart';
// import { AggregationPatch } from '../../agregation/AggregationPatch';
// import { DebugPage } from '../../debug/DebugPage';
// import { SetsStart } from '../../sets/SetsStart';
// import { DiagnosticNet } from '../../device/DiagnosticNet';

class routing {
  constructor() {
    makeAutoObservable(this);
  }

  pages = [
    {
      path: 'info',
      name: 'Информация по коду',
      active: false,
    },
    {
      path: 'setting',
      name: 'Настройки',
      active: false,
    },
    {
      path: 'tasks',
      name: 'Сериализация',
      active: false,
    },
    {
      path: 'defect',
      name: 'Отбраковка',
      active: false,
    },
    {
      path: 'printing',
      name: 'Повтор печати',
      active: false,
    },
    {
      path: 'attachments',
      name: 'Печать вложений',
      active: false,
    },
    {
      path: 'agregationNew',
      name: 'Сбор агрегата',
      active: false,
    },
    {
      path: 'agregationPatch',
      name: 'Изменить агрегат',
      active: true,
    },
    {
      path: 'agregationCheckSpeed',
      name: 'Быстрое изменение',
      active: false,
    },
    {
      path: 'agregationCheck',
      name: 'Проверить агрегат',
      active: false,
    },
    {
      path: 'agregationAttach',
      name: 'Проверка вложений',
      active: false,
    },
    {
      path: 'debug',
      name: 'Логирование',
      active: false,
    },
    {
      path: 'setsNew',
      name: 'Сбор набора',
      active: false,
    },
    {
      path: 'setsCheck',
      name: 'Проверка набора',
      active: false,
    },
    {
      path: 'diag_net',
      name: 'Диагностика сети',
      active: false,
    },
    {
      path: 'write_off',
      name: 'Списание',
      active: false,
    },
  ];

  navigate = path => {
    this.pages.map(page => {
      page.active = page.path === path;
      if (page.path === path) {
        console.log(`Переход на ${page.name}`);
        console.log('Версия DMC mobile', state_version.version_app);
      }
      return page;
    });
  };
}
export default new routing();
