import state_1c from '../state/state_1c';
import {req1C} from './api.config1C';

class apiRequest1c {
  getAllDocunets = async () => {
    const res = await req1C(
      `DMC_Document?doc_startdate=${state_1c.dateStart}&doc_enddate=${state_1c.dateEnd}`,
    );
    if (res) {
      state_1c.setParameters('documets_1c', res.data);
      console.log('getAllDocunets', res.data);
    }
  };
}
export default new apiRequest1c();
