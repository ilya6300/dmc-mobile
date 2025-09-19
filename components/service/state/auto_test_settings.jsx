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
      taskid: '1348236', // Задание с которым происходит тестирование
    },
    dm_info: {
      dm_info_speed: 3000, // Скорость считывания ифно по коду
      active: false,
    },
    serialisation: {
      serialisation_speed: 1000, // Скорость считывания сериализации
      count_serial_0: 1, // Количество тестов сериализации без агрегирования
      count_serial_1: null, // Количество тестов сериализации 0 уровня
      count_serial_2: null, // Количество тестов сериализации 1 уровня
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
