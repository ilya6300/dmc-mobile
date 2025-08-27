import state_1c from '../state/state_1c';
import {req1C} from './api.config1C';

class apiRequest1c {
  getAllDocunets = async () => {
    const res = await req1C(
      `DMC_Document?doc_startdate=${new Date(
        state_1c.dateStart,
      ).toLocaleDateString()}&doc_enddate=${new Date(
        state_1c.dateEnd,
      ).toLocaleDateString()}`,
    );
    if (res) {
      state_1c.setParameters('documets_1c', res.data);
      console.log('documets_1c', res.data);
    }
  };

  getDocumentUUID = async uuid => {
    const res = await apiRequest1c(`DMC_Document?doc_uid_doc=${uuid}`);
    if (res) {
      console.log('getDocumentUUID', res.data);
    }
  };
}
export default new apiRequest1c();
