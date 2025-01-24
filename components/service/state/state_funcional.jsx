import AsyncStorage from '@react-native-async-storage/async-storage';
import {makeAutoObservable} from 'mobx';

class stateFuncional {
  constructor() {
    makeAutoObservable(this);
  }

  visible_start_select = false;
  start_page = '';

  setVisibleSelectFlag = boolean => {
    console.log(1);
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
      id: 4,
      name: 'Отбраковка',
      event: 'defect',
      start_active: false,
    },
    {
      id: 5,
      name: 'Повтор печати',
      event: 'printing',
      start_active: false,
    },
  ];

  getStartPageList = async () => {
    // console.log('1111111', await AsyncStorage.getItem('start_page'));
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
        item.start_active = true;
      } else {
        item.start_active = false;
      }
    });
    this.setVisibleSelectFlag(false);
    await AsyncStorage.setItem('start_page', e.event);
    console.log('0000000', await AsyncStorage.getItem('start_page'));
  };
}

export default new stateFuncional();
