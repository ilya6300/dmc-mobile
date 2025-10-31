import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeAutoObservable } from 'mobx';
import async_state from './async_state';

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
    {
      id: 8,
      name: '1С обмен',
      event: '_1с',
      start_active: false,
    },
  ];

  getStartPageList = async () => {
    if ((await AsyncStorage.getItem('start_page')) === null) {
      return this.setVisibleSelectFlag(true);
    }
    this.collectionMenu.forEach(async item => {
      if ((await AsyncStorage.getItem('start_page')) === item.event) {
        item.start_active = true;
      } else {
        item.start_active = false;
      }
    });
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

  sortAB = (data, name) => {
    console.log('sortAB');
    return data.sort((a, b) => {
      try {
        const dateA = new Date(a[name]).getTime();
        const dateB = new Date(b[name]).getTime();
        return dateB - dateA; // по возрастанию
      } catch (error) {
        console.error('Ошибка сортировки по дате:', error);
        return 0;
      }
    });
  };
}

export default new stateFuncional();
