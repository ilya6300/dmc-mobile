import { makeAutoObservable, runInAction } from 'mobx';
import DMInfo from '../../scanning/DMInfo';
import { Setting } from '../../setting/Setting';
import { TaskStart } from '../../tasks/TaskStart';
import { DefectComponent } from '../../defect/DefectComponent';
import RePrinting from '../../printing/RePrinting';
import { AgregationStart } from '../../agregation/AgregationStart';
import { AggregationPatch } from '../../agregation/AggregationPatch';
import { DebugPage } from '../../debug/DebugPage';
import { SetsStart } from '../../sets/SetsStart';
import { DiagnosticNet } from '../../device/DiagnosticNet';

class routing {
  constructor() {
    makeAutoObservable(this);
  }

  pages = [
    {
      path: 'info',
      page: <DMInfo />,
      name: 'Информация по коду',
      active: false,
    },
    {
      path: 'setting',
      page: <Setting />,
      name: 'Настройки',
      active: false,
    },
    {
      path: 'tasks',
      page: <TaskStart />,
      name: 'Сериализация',
      active: false,
    },
    {
      path: 'defect',
      page: <DefectComponent />,
      name: 'Отбраковка',
      active: false,
    },
    {
      path: 'printing',
      page: <RePrinting />,
      name: 'Повтор печати',
      active: false,
    },
    {
      path: 'agregationNew',
      page: <AgregationStart />,
      name: 'Сбор агрегата',
      active: false,
    },
    {
      path: 'agregationPatch',
      page: <AgregationStart />,
      name: 'Изменить агрегат',
      active: true,
    },
    {
      path: 'agregationCheckSpeed',
      page: <AgregationStart />,
      name: 'Быстрое изменение',
      active: false,
    },
    {
      path: 'agregationCheck',
      page: <AgregationStart />,
      name: 'Проверить агрегат',
      active: false,
    },
    {
      path: 'debug',
      page: <DebugPage />,
      name: 'Логирование',
      active: false,
    },
    {
      path: 'setsNew',
      page: <SetsStart />,
      name: 'Сбор набора',
      active: false,
    },
    {
      path: 'setsCheck',
      page: <SetsStart />,
      name: 'Проверка набора',
      active: false,
    },
    {
      path: 'diag_net',
      page: <DiagnosticNet />,
      name: 'Диагностика сети',
      active: false,
    },
  ];

  navigate = path => {
    this.pages.map(page => {
      page.active = page.path === path;
      if (page.path === path) {
        console.log(`Переход на ${page.name}`);
      }
      return page;
    });
  };
}
export default new routing();
