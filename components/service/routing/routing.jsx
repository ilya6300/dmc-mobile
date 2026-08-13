import { makeAutoObservable } from 'mobx';
import state_version from '../state/state_version';
import state from '../state/state';

class routing {
  constructor() {
    makeAutoObservable(this);
  }

  pages = [
    {
      path: 'info',
      name: 'Информация по коду',
      active: true,
      subscription: 0,
    },
    {
      path: 'setting',
      name: 'Настройки',
      active: false,
      subscription: 0,
    },
    {
      path: 'tasks',
      name: 'Сериализация',
      active: false,
      subscription: 1,
    },
    {
      path: 'defect',
      name: 'Отбраковка',
      active: false,
      subscription: 1,
    },
    {
      path: 'printing',
      name: 'Повтор печати',
      active: false,
      subscription: 1,
    },
    {
      path: 'attachments',
      name: 'Печать вложений',
      active: false,
      subscription: 1,
    },
    {
      path: 'agregationNew',
      name: 'Сбор агрегата',
      active: false,
      subscription: 1,
    },
    {
      path: 'agregationPatch',
      name: 'Изменить агрегат',
      active: false,
      subscription: 1,
    },
    {
      path: 'agregationCheckSpeed',
      name: 'Быстрое изменение',
      active: false,
      subscription: 1,
    },
    {
      path: 'agregationCheck',
      name: 'Проверить агрегат',
      active: false,
      subscription: 1,
    },
    {
      path: 'agregationAttach',
      name: 'Проверка вложений',
      active: false,
      subscription: 1,
    },
    {
      path: 'debug',
      name: 'Логирование',
      active: false,
      subscription: 1,
    },
    {
      path: 'setsNew',
      name: 'Сбор набора',
      active: false,
      subscription: 1,
    },
    {
      path: 'setsCheck',
      name: 'Проверка набора',
      active: false,
      subscription: 1,
    },
    {
      path: 'setsPatch',
      name: 'Изменение набора',
      active: false,
      subscription: 1,
    },
    {
      path: 'diag_net',
      name: 'Диагностика сети',
      active: false,
      subscription: 0,
    },
    {
      path: 'write_off',
      name: 'Списание',
      active: false,
      subscription: 1,
    },
    {
      path: '_1с',
      name: '1С обмен',
      active: false,
      subscription: 1,
    },
  ];

  navigate = path => {
    this.pages = this.pages.map(page => {
      if (page.path === path) {
        console.log(`Переход на ${page.name}`);
        console.log('Версия DMC mobile', state_version.version_app);
      }
      return { ...page, active: page.path === path };
    });
  };

  noLicensing = (name) => {
    state.visibleMessageServer(
      false,
      'Не найдена лицензия для данного устройства',
      'error',
    );
    this.navigate(name);
  };
}
export default new routing();
