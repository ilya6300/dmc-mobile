import apiRequest from '../api/api.request';
import {Dimensions} from 'react-native';
import {makeAutoObservable, runInAction} from 'mobx';

class State {
  constructor() {
    makeAutoObservable(this);
  }

  size_response = 200;
  count_verification = 0;
  btn_cam_vivible = true;
  scan_message = '';
  status_task = 0;
  wDisplay = Dimensions.get('window').width;
  server_msg_modal = false;
  server_message = '';
  server_status = 0;
  server_ping = false;
  loading_border_server_ping = 0;

  animationLoadingLineBorder = async () => {
    const taimer = setInterval(() => {
      if (this.loading_border_server_ping < 97) {
        runInAction(() => {
          this.loading_border_server_ping = this.loading_border_server_ping + 3;
        });
      } else {
        runInAction(() => {
          this.loading_border_server_ping = 0;
        });
      }
    }, 200);
    setTimeout(() => {
      clearTimeout(taimer);
    }, 5000);
  };

  visibleMessageServer = async (bollean, message) => {
    runInAction(() => {
      this.server_msg_modal = bollean;
      if (bollean) {
        this.server_message = message;
        setTimeout(async () => {
          runInAction((this.server_msg_modal = false));
        }, 3000);
      }
    });
  };

  serverPing = async bollean => {
    this.server_ping = bollean;
  };

  setBtnCamVisible = boolean => {
    this.btn_cam_vivible = boolean;
  };
  readCounterVerification = async count => {
    this.count_verification = count;
  };

  countIncrementVerification = async () => {
    return (this.count_verification = this.count_verification + 1);
  };

  setServerStatus = status => {
    this.server_status = status;
    console.log('state status server', this.server_status);
  };

  // Агрегация
  agregationCollection = {level: 0, task: 0, size: 0, group: []};
  agregationLoading = false;

  resetAgregationCollection = () => {
    this.agregationCollection = {level: 0, task: 0, size: 0, group: []};
  };

  writeScanMessage = async msg => {
    this.scan_message = msg;
  };

  createListAgrehate = async agrid => {
    this.agregationLoading = false;
    this.agregationCollection = {level: 0, task: 0, size: 0, group: []};
    try {
      const resLevel = await apiRequest.getAggregateLevel(agrid);
      if (resLevel === undefined) {
        return null;
      }
      console.log('resLevel', resLevel);
      this.agregationCollection.level = resLevel.level;
      this.agregationCollection.task = resLevel.taskid;
      const res = await apiRequest.getAggregateList(agrid);
      res.forEach(a => {
        this.agregationCollection.group = [
          ...this.agregationCollection.group,
          {dm: a.dm, check: false},
        ];
      });
    } catch (e) {
      console.error('eeeee resLevel', e);
    } finally {
      const resSize = await apiRequest.getAllTasks(
        `?size=1&number=0&tasks=${this.agregationCollection.task}`,
      );
      if (resSize.length === 0) {
        return null;
      }
      for (let key in resSize[0].dimensions) {
        if (resSize[0].dimensions.hasOwnProperty(key)) {
          if (Number(key) === this.agregationCollection.level) {
            this.agregationCollection.size = resSize[0].dimensions[key].size;
            console.log(
              `key  ${key} : ${JSON.stringify(resSize[0].dimensions[key])}`,
            );
          }
        }
      }

      this.agregationCollection.task =
        resSize[0].dimensions[this.agregationCollection.level].size;
      this.agregationLoading = true;
    }
    return this.agregationCollection.group;
  };
}

export default new State();
