import auto_test_settings from '../../state/auto_test_settings';
import auto_test_state from '../../state/auto_test_state';

class stateAutotestReprint {
  testRePrint = (func, closed) => {
    let i = 0;
    const intervalID = setInterval(async () => {
      console.log(
        'testRePrint',
        auto_test_state.autoTestTasks[auto_test_state.indx].dataAggrDM[i],
      );
      if (auto_test_state.wait) return;
      await func(
        auto_test_state.autoTestTasks[auto_test_state.indx].dataAggrDM[i],
      );
      if (
        i >=
        auto_test_state.autoTestTasks[auto_test_state.indx].dataAggrDM.length *
          3
      ) {
        clearInterval(intervalID);
        console.log('Печать завершена');
      }

      i++;
      auto_test_state.setParametrs('wait', true);
    }, auto_test_settings.settings.reprint.reprint_speed + 4000);
  };
}
export default new stateAutotestReprint();
