import apiRequest from '../api/api.request';
import {Dimensions} from 'react-native';
import {makeAutoObservable, runInAction} from 'mobx';
import {error, tasksGreen} from '../../../style/var_style';

class State {
  constructor() {
    makeAutoObservable(this);
  }

  size_response = 20000;
  count_verification = 0;
  btn_cam_vivible = true;
  scan_message = '';
  status_task = 0;
  wDisplay = Dimensions.get('window').width;
  hDisplay = Dimensions.get('window').height;
  pingName = '';
  pingIndicator = '#929090e6';
  pingBorder = '#6c6c6ce6';
  dm = '';

  server_msg_modal = false;
  server_message = '';
  server_status = 0;
  server_ping = false;
  loading_border_server_ping = 0;
  printing_in_progress = false;
  loadingPage = false;
  error_ping = false;
  scan_allowed = true;
  audio_error = true;

  setParameters = (parametr, value) => {
    this[`${parametr}`] = value;
  };

  setScanAllowed = boolean => {
    this.scan_allowed = boolean;
  };

  setErrorPing = async boolean => {
    this.error_ping = boolean;
    if (this.error_ping) {
      setTimeout(async () => {
        console.log('false');
        const ping = await apiRequest.testServer();
        console.log(ping);
      }, 5000);
    } else {
      setTimeout(async () => {
        console.log('true');
        const ping = await apiRequest.testServer();
        console.log(ping);
      }, 60000);
    }
  };

  setPingIndicator = async ok => {
    if (ok) {
      console.log(1);
      this.pingName = 'server ok!';
      this.pingIndicator = tasksGreen;
      this.pingBorder = tasksGreen;
    } else {
      console.log(2);
      this.pingName = 'server error';
      this.pingIndicator = error;
      this.pingBorder = error;
    }
  };

  setLoadingPage = boolean => {
    this.loadingPage = boolean;
  };

  setPrintingInProgress = boolean => {
    this.printing_in_progress = boolean;
  };

  setRePrinting = boolean => {
    this.re_printing = boolean;
  };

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

  visibleMessageServer = async (boolean, message) => {
    runInAction(() => {
      if (boolean) {
        this.server_msg_modal = boolean;
        if (boolean) {
          this.server_message = message;
          setTimeout(async () => {
            runInAction((this.server_msg_modal = false));
          }, 5000);
        }
      } else if (message !== undefined && !boolean) {
        this.server_msg_modal = true;
        this.server_message = message;
      } else {
        this.server_msg_modal = false;
      }
    });
  };

  serverPing = async boolean => {
    this.server_ping = boolean;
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
    // console.log('state status server', this.server_status);
  };

  // Агрегация
  // aggregationCollection = {agr_code: '', level: 0, task: 0, size: 0, group: []};
  // agregationLoading = false;

  // resetaggregationCollection = () => {
  //   this.aggregationCollection = {
  //     agr_code: '',
  //     level: 0,
  //     task: 0,
  //     size: 0,
  //     group: [],
  //   };
  // };

  // editDMGroup = dm_id => {
  //   console.log(1);
  //   console.log('dm_id', dm_id);
  //   const dmID = this.aggregationCollection.group.find(
  //     dm => dm.dm === dm_id.dm,
  //   );
  //   if (dmID) {
  //     console.log('dmID', dmID);
  //     dmID.check = true;
  //   }
  //   console.log(
  //     'this.aggregationCollection.group',
  //     this.aggregationCollection.group,
  //   );
  // };

  // addDMGroup = el => {
  //   console.log('до', this.aggregationCollection.group);
  //   this.aggregationCollection.group = [
  //     ...this.aggregationCollection.group,
  //     el,
  //   ];
  //   console.log('после', this.aggregationCollection.group);
  // };

  writeScanMessage = async msg => {
    this.scan_message = msg;
  };

  // createListAgrehate = async agrid => {
  //   // console.log('====================', agrid);
  //   this.agregationLoading = false;
  //   this.aggregationCollection = {
  //     aggr_gtin: '',
  //     level: 0,
  //     task: 0,
  //     size: 0,
  //     group: [],
  //   };
  //   try {
  //     const resLevel = await apiRequest.getAggregateLevel(agrid);
  //     if (resLevel === null) {
  //       return null;
  //     }
  //     if (resLevel.aggr_gtin !== undefined) {
  //       this.aggregationCollection.aggr_gtin = resLevel.aggr_gtin;
  //       this.aggregationCollection.level = resLevel.level;
  //     } else {
  //       this.aggregationCollection.level = 0;
  //     }
  //     console.log('///////////resLevel/////////////', resLevel);

  //     this.aggregationCollection.task = resLevel.taskid;
  //     if (resLevel.aggr_gtin !== undefined) {
  //       const res = await apiRequest.getAggregateList(agrid);
  //       // console.log('getAggregateList', res);
  //       res.forEach(a => {
  //         this.aggregationCollection.group = [
  //           ...this.aggregationCollection.group,
  //           {dm: a.dm, check: false},
  //         ];
  //       });
  //     } else {
  //       this.aggregationCollection.group = [
  //         ...this.aggregationCollection.group,
  //         {dm: resLevel.dm, check: true},
  //       ];
  //     }

  //     // console.log(1);
  //   } catch (e) {
  //     console.error('eeeee resLevel', e);
  //   } finally {
  //     console.log(
  //       '******* ********* this.aggregationCollection ******** **********',
  //       this.aggregationCollection,
  //     );
  //     // console.log(2);
  //     const resSize = await apiRequest.getAllTasks(
  //       `?size=1&number=0&tasks=${this.aggregationCollection.task}`,
  //     );
  //     // console.log(resSize, 3);
  //     if (resSize.length === 0) {
  //       // console.log('resSize.length === 0');
  //       return null;
  //     }
  //     // console.log(4);
  //     for (let key in resSize[0].dimensions) {
  //       if (resSize[0].dimensions.hasOwnProperty(key)) {
  //         if (Number(key) === this.aggregationCollection.level) {
  //           this.aggregationCollection.size = resSize[0].dimensions[key].size;
  //           // console.log(
  //           //   `key  ${key} : ${JSON.stringify(resSize[0].dimensions[key])}`,
  //           // );
  //         }
  //       }
  //     }
  //     // console.log(5);
  //     this.aggregationCollection.size =
  //       resSize[0].dimensions[this.aggregationCollection.level].size;
  //     this.agregationLoading = true;
  //   }
  //   // console.log(
  //   //   '---------------------this.aggregationCollection---------',
  //   //   this.aggregationCollection,
  //   // );
  //   return this.aggregationCollection.group;
  // };
}

export default new State();
