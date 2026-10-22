import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeAutoObservable } from 'mobx';
import async_state from './async_state';
import apiRequest from '../api/api.request';
import state from './state';

class stateFuncional {
  constructor() {
    makeAutoObservable(this);
  }

  visible_start_select = false;
  start_page = '';

  setVisibleSelectFlag = boolean => {
    this.visible_start_select = boolean;
  };

  collectionMenu = [
    {
      id: 1,
      name: 'Информация по коду',
      event: 'info',
      start_active: false,
    },
    {
      id: 2,
      name: 'Сериализация',
      event: 'tasks',
      start_active: false,
    },
    {
      id: 3,
      name: 'Проверка агрегата',
      event: 'agregationCheck',
      start_active: false,
    },
    {
      id: 4,
      name: 'Сбор агрегата',
      event: 'agregationNew',
      start_active: false,
    },
    {
      id: 4,
      name: 'Изменение агрегата',
      event: 'agregationPatch',
      start_active: false,
    },
    {
      id: 5,
      name: 'Быстр. изм. агрегата',
      event: 'agregationCheckSpeed',
      start_active: false,
    },
    {
      id: 5,
      name: 'Сбор набора',
      event: 'setsNew',
      start_active: false,
    },
    {
      id: 8,
      name: 'Проверка набора',
      event: 'setsCheck',
      start_active: false,
    },
    {
      id: 9,
      name: 'Отбраковка',
      event: 'defect',
      start_active: false,
    },
    {
      id: 7,
      name: 'Повтор печати',
      event: 'printing',
      start_active: false,
    },
    // {
    //   id: 8,
    //   name: '1С обмен',
    //   event: '_1с',
    //   start_active: false,
    // },
  ];

  getStartPageList = async () => {
    const savedPage = await AsyncStorage.getItem('start_page');

    if (savedPage === null) {
      this.setVisibleSelectFlag(true);
      return;
    }

    for (const item of this.collectionMenu) {
      item.start_active = item.event === savedPage;
    }
  };

  setStartActive = async e => {
    this.collectionMenu.forEach(item => {
      if (e.id === item.id) {
        if (item.event === '_1с') {
          async_state.getStoreData('_1с', true);
        }
        item.start_active = true;
      } else {
        item.start_active = false;
      }
    });
    this.setVisibleSelectFlag(false);
    await AsyncStorage.setItem('start_page', e.event);
  };

  getAttachments = async (lvl, code) => {
    // Версия сервера 1047 и выше
    if (String(state.version_server).includes('1047')) {
      const attachments = await apiRequest.getAggregationID(code);
      if (attachments) {
        return attachments.content_count;
      } else {
        console.error('Не удалось получить количество вложения агрегата');
      }
    } else {
      // Версия сервера 1046 и ниже
      if (lvl === 0) {
        const attachments = await apiRequest.allDMin(
          `?size=${500}&aggregate=${code}`,
        );
        if (typeof attachments.total_records === 'number') {
          return attachments.total_records;
        } else {
          console.error('Не удалось получить количество вложения агрегата');
        }
      } else {
        const attachments = await apiRequest.getAllAggregatesV2(
          `?size=500&number=0&parent_id=${code}&by_unit_id=ASC`,
        );
        if (typeof attachments.total_records === 'number') {
          return attachments.total_records;
        } else {
          console.error('Не удалось получить количество вложения агрегата');
        }
      }
    }
  };
}

export default new stateFuncional();
