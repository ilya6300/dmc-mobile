import audio_state from '../state/audio_state';
import state from '../state/state';
import state_1c from '../state/state_1c';
import { req1C } from './api.config1C';

class apiRequest1c {
  getAllDocunets = async () => {
    state_1c.setParameters('documents_1c', []);
    const res = await req1C(
      `doc?doc_startdate=${state_1c.transformDate(
        state_1c.dateStart,
      )}&doc_enddate=${state_1c.transformDate(state_1c.dateEnd)}`,
    );
    if (res) {
      state_1c.setParameters('documents_1c', res.data.docs);
    }
  };

  getDocumentUUID = async uuid => {
    try {
      state.setParameters('scan_message', '');
      const res = await req1C(`doc?doc_uid=${uuid}`);
      if (res.status === 200) {
        state_1c.setParameters('document_1c', res.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  postDocument1C = async data => {
    try {
      const res = await req1C.patch(`doc`, data);
      if (res) {
        return res.data;
      } else {
        console.error('Изменение документа 1с', res);
      }
    } catch (e) {
      console.error('Изменение документа 1с', e);
    }
  };

  getDM1CID = async (doc_uid, dm) => {
    try {
      const res = await req1C(`mark?doc_uid=${doc_uid}&dm=${dm}`);
      if (res?.status === 200) {
        audio_state.soundSeccess();
        state.setParameters('scan_message', `${dm} добавлен в документ`);
        return res.data;
      }
    } catch (e) {
      console.error(e.response?.data);
      audio_state.soundError();
      if (e?.response) {
        state.setParameters('scan_message', e.response?.data.message);
      }
      return e.response?.data;
    }
  };

  deleteDM1CID = async dm => {
    const res = await req1C.delete(
      `mark?doc_uid=${state_1c.documents_1c.doc_uid}&dm=${dm}`,
    );
    if (res?.status === 200) {
      console.log(res);
    }
  };
}
export default new apiRequest1c();
