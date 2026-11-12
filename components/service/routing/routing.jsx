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
      subscriptionCompany: false,
    },
    {
      path: 'setting',
      name: 'Настройки',
      active: false,
      subscription: 0,
      subscriptionCompany: false,
    },
    {
      path: 'tasks',
      name: 'Сериализация',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'defect',
      name: 'Отбраковка',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'rejectProcess',
      name: 'Обработка брака',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'printing',
      name: 'Повтор печати',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'attachments',
      name: 'Печать вложений',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'agregationNew',
      name: 'Сбор агрегата',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'agregationPatch',
      name: 'Изменить агрегат',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'agregationCheckSpeed',
      name: 'Быстрое изменение',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'agregationCheck',
      name: 'Проверить агрегат',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'agregationAttach',
      name: 'Проверка вложений',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'agregationSearch',
      name: 'Поиск агрегата',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'debug',
      name: 'Логирование',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'setsNew',
      name: 'Сбор набора',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'setsCheck',
      name: 'Проверка набора',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'setsPatch',
      name: 'Изменение набора',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: 'diag_net',
      name: 'Диагностика сети',
      active: false,
      subscription: 0,
      subscriptionCompany: false,
    },
    {
      path: 'write_off',
      name: 'Списание',
      active: false,
      subscription: 1,
      subscriptionCompany: false,
    },
    {
      path: '_1с',
      name: '1С обмен',
      active: false,
      subscription: 1,
      subscriptionCompany: true,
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

  noLicensing = name => {
    state.visibleMessageServer(
      false,
      'Не найдена лицензия для данного устройства',
      'error',
    );
    this.navigate(name);
  };
}
export default new routing();
