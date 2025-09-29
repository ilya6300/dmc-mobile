import apiRequest from '../../api/api.request';
import async_state from '../../state/async_state';
import auto_test_settings from '../../state/auto_test_settings';
import auto_test_state from '../../state/auto_test_state';
import state from '../../state/state';

class stateAutotestSerialisation {
  test_scan_allowed = true;
  fakeDMStatusList = [50];

  fakeDMList = [
    {
      all_dm: 'è0103665585902190215)gWaaanOxpii↔93dGVz',
      dm: '0103665585902190215)gWvfKnOxpii',
      status: 10,
      tail: '↔93dGVz',
    },
  ];

  setParametrs = (name, value) => {
    this[`${name}`] = value;
  };

  serialisationFakeDM = async (func, closed, closed2) => {
    try {
      iFakeDM = 0;
      const intervalFakeDM = setInterval(async () => {
        await func(this.fakeDMList[iFakeDM].dm);
        iFakeDM = iFakeDM + 1;
        if (iFakeDM >= this.fakeDMList.length) {
          clearInterval(intervalFakeDM);
          this.serialisationFakeStatus(func, closed, closed2);
        }
      }, auto_test_settings.settings.serialisation.serialisation_speed);
    } catch (e) {
      console.error(e);
    }
  };

  serialisationFakeStatus = async (func, closed, closed2) => {
    let fakeStatusList = 0;

    const intervalFakeStatus = setInterval(async () => {
      const tempCount = state.count_verification;
      const resStatus = await apiRequest.patchDM(
        auto_test_state.listDM[auto_test_state.indxDM].dm,
        {status: this.fakeDMStatusList[fakeStatusList]},
        '',
        auto_test_settings.settings.task.taskid,
      );
      if (resStatus === 200) {
        if (this.test_scan_allowed) {
          this.setParametrs('test_scan_allowed', true);
          const resFunc = await func(
            auto_test_state.listDM[auto_test_state.indxDM],
          );
          //   console.log('resStatus.data.data 2', auto_test_state.listDM[auto_test_state.indxDM]);
          if (resFunc) {
            const countCheck = await apiRequest.checkCountDM(
              auto_test_settings.settings.task.taskid,
            );
            console.log(
              'tempCount, countCheck.verified',
              tempCount,
              countCheck.verified,
            );
            if (countCheck) {
              this.setParametrs('test_scan_allowed', false);
              auto_test_state.checkCountAfter(
                tempCount,
                countCheck.verified,
                'Верифицировался КМ который не должен верифицироваться',
              );
            }
          }
        }
      }

      console.log('fakeStatusList 1', fakeStatusList);
      if (fakeStatusList === this.fakeDMStatusList.length) {
        console.log('fakeStatusList 2');

        clearInterval(intervalFakeStatus);
        closed2(true);
        closed(false);
      }
      fakeStatusList++;
      auto_test_state.setParametrs('indxDM', auto_test_state.indxDM + 1);
    }, auto_test_settings.settings.serialisation.serialisation_speed);
  };

  testSerialisation = async (func, closed, closed2) => {
    console.log('testSerialisation');
    this.setParametrs('test_scan_allowed', true);
    let i = 0;
    try {
      if (
        auto_test_settings.settings.serialisation.count_serial_1 === null &&
        auto_test_state.autoTestTasks[auto_test_state.indx].level === 1
      ) {
        auto_test_state.setParametrs(
          'printer_control_aggr_old',
          async_state.control_print_aggregation,
        );
        async_state.getStoreData('control_print_aggregation', false);
        auto_test_settings.getSizeAggregate();
      }
      // async_state.
      // count - сколько нужно отсканировать кодов
      const count =
        auto_test_state.autoTestTasks[auto_test_state.indx].level === 0
          ? auto_test_settings.settings.serialisation.count_serial_0
          : auto_test_state.autoTestTasks[auto_test_state.indx].level === 1
          ? auto_test_settings.settings.serialisation.count_serial_1
          : auto_test_settings.settings.serialisation.count_serial_2;

      auto_test_state.intervalID = setInterval(async () => {
        // если wait и level с агрегированием, то ждём контрольное окно печати
        if (this.wait) return;

        if (!auto_test_state.listDM[auto_test_state.indxDM]) {
          auto_test_state.setParametrs('wait', true);
          return state.visibleMessageServer(
            true,
            'КМ доступных к сериализации в задание нет',
          );
        }
        const resFunc = await func(
          auto_test_state.listDM[auto_test_state.indxDM],
        );
        if (
          auto_test_state.listDM[auto_test_state.indxDM].status === 10 ||
          auto_test_state.listDM[auto_test_state.indxDM].status === 20
        ) {
          if (resFunc) {
            if (this.test_scan_allowed) {
              this.setParametrs('test_scan_allowed', false);
              const tempCount = state.count_verification;
              const countCheck = await apiRequest.checkCountDM(
                auto_test_settings.settings.task.taskid,
              );
              console.log('testserialisation ==countCheck==>', countCheck);
              if (countCheck) {
                i++;
                this.setParametrs('test_scan_allowed', true);
                auto_test_state.checkCountAfter(
                  tempCount,
                  countCheck.verified,
                  'Не прибавился счётчик верификации',
                );
              }
            }
          }
        }
        console.log(
          '====>',
          i,
          count,
          auto_test_state.autoTestTasks[auto_test_state.indx].level,
        );
        if (i >= count) {
          if (auto_test_state.autoTestTasks[auto_test_state.indx].level === 0) {
            clearInterval(auto_test_state.intervalID);
            await this.serialisationFakeDM(func, closed, closed2);
          } else {
            clearInterval(auto_test_state.intervalID);
            closed2(true);
            closed(false);
          }
          // Проверка, есть ли последующие уровни с агрегатом для проверки
          if (
            auto_test_state.dimensions[
              auto_test_state.autoTestTasks[auto_test_state.indx].level
            ]
          ) {
            auto_test_state.autoTestTasks[auto_test_state.indx].level =
              auto_test_state.autoTestTasks[auto_test_state.indx].level + 1;
          } else {
            auto_test_state.updateAutoTestTasks('check', true);
            async_state.getStoreData(
              'control_print_aggregation',
              auto_test_state.printer_control_aggr_old,
            );
            if (this.wait) return;
            console.log('Сериализация завершена', auto_test_state.indx);
            auto_test_state.nextCheck();
          }
          return;
        }
        auto_test_state.setParametrs('indxDM', auto_test_state.indxDM + 1);
      }, auto_test_settings.settings.serialisation.serialisation_speed);
    } catch (e) {
      console.error('testSerialisation', e);
    }
  };
}
export default new stateAutotestSerialisation();
