import audio_state from '../state/audio_state';
import state from '../state/state';
import state_1c from '../state/state_1c';
import state_funcional from '../state/state_funcional';
import { req1C } from './api.config1C';

class apiRequest1c {
  getAllDocunets = async () => {
    state_1c.setParameters('documents_1c', []);
    const res = await req1C(
      `DMC_Document?doc_startdate=${state_1c.transformDate(
        state_1c.dateStart,
      )}&doc_enddate=${state_1c.transformDate(state_1c.dateEnd)}`,
    );
    if (res) {
      state_1c.setParameters(
        'documents_1c',
        state_funcional.sortAB(res.data.docs, 'doc_date'),
      );
      console.log('documents_1c', res.data.docs);
    }
  };

  getDocumentUUID = async uuid => {
    try {
      state.setParameters('scan_message', '');
      const res = await req1C(`DMC_Document?doc_uid_doc=${uuid}`);
      if (res.status === 200) {
        console.log('document_1c', res);
        state_1c.setParameters('document_1c', res.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  postDocument1C = async data => {
    try {
      // console.log('postDocument1C 1', data);
      const res = await req1C.patch(`DMC_Document`, data);
      if (res) {
        return res.data;
      } else {
        console.error('postDocument1C 2', res);
      }
    } catch (e) {
      console.error('postDocument1C', e);
    }
  };

  getDM1CID = async (doc_uid, dm) => {
    try {
      console.log('getDM1CID 1', doc_uid, dm);
      const res = await req1C(`DMC_Mark?doc_uid=${doc_uid}&dm=${dm}`);
      console.log('getDM1CID 2', res);
      if (res.status === 200) {
        console.log(res.data.mark_info);
        state_1c.setParameters('scan_product', res.data.mark_info);
        audio_state.soundSeccess();
        state.setParameters('scan_message', `${dm} добавлен в документ`);
        return res.data.mark_info;
      }
    } catch (error) {
      console.log('getDM1CID 3', error.response?.data.message);
      audio_state.soundError();
      if (e) {
        console.log('Error response data:', e.response?.data.message);
        state.setParameters('scan_message', e.response?.data.message);
      }
      return false;
    }
  };

  deleteDM1CID = async dm => {
    try {
      console.log('deleteDM1CID', dm);
      const res = await req1C.delete(
        `DMC_Mark?doc_uid=${state_1c.documents_1c.doc_uid}&dm=${dm}`,
      );
      if (res.status === 200) {
        console.log(res);
        return res.status;
      }
    } catch (e) {
      console.log('Error response data:', e.response?.data.message);
    }
  };
}
export default new apiRequest1c();
