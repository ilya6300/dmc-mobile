import auto_test_state from './auto_test_state';
import state_aggregation from './state_aggregation';
import {makeAutoObservable} from 'mobx';

class autoTestSettings {
  constructor() {
    makeAutoObservable(this);
  }

  settings = {
    size_req: 1500, // Запрос количества элементов по api
    task: {
      taskid: '1348248', // Задание с которым происходит тестирование
      // taskid: '1348246', // Задание с которым происходит тестирование без агрегата
    },
    dm_info: {
      dm_info_speed: 3000, // Скорость считывания ифно по коду
      active: false,
    },
    serialisation: {
      serialisation_speed: 1500, // Скорость считывания сериализации
      count_serial_0: 2, // Количество тестов сериализации без агрегирования
      count_serial_1: null, // Количество тестов сериализации 0 уровня
      count_serial_2: null, // Количество тестов сериализации 1 уровня
      active: false,
    },
    reprint: {
      reprint_speed: 3000,
      active: true,
    },
  };

  getSizeAggregate = () => {
    const calcSize = size => {
      if (auto_test_state.auto_scan_tasks) {
        return size - 1;
      } else {
        return size;
      }
    };

    this.settings.serialisation = {
      ...this.settings.serialisation,
      count_serial_1: calcSize(
        state_aggregation.structure_list_aggregation[0]?.size * 1,
      ),
      count_serial_2: calcSize(
        state_aggregation.structure_list_aggregation[1]?.size *
          state_aggregation.structure_list_aggregation[0]?.size *
          1,
      ),
    };
  };
}
export default new autoTestSettings();
