import auto_test_settings from "../../state/auto_test_settings";
import auto_test_state from "../../state/auto_test_state";

class stateAutotestDmInfo {
  testInfoDM = async func => {
    try {
      let i = 0;
      const intervalID = setInterval(async () => {
        await func(auto_test_state.listDM[i]);
        if (i === 2) {
          clearInterval(intervalID);
          auto_test_state.updateAutoTestTasks('check', true);
          auto_test_state.setParametrs('indx', auto_test_state.indx + 1);
          console.log('auto_test_state.autoTestTasks', auto_test_state.autoTestTasks);
          auto_test_state.funcMove(auto_test_state.autoTestTasks[auto_test_state.indx]);
        }
        i++;
      }, auto_test_settings.settings.dm_info.dm_info_speed);
    } catch (e) {
      console.error('testInfoDM', e);
      auto_test_state.updateAutoTestTasks('error', true);
    }
  };
}
export default new stateAutotestDmInfo();
