import async_state from '../state/async_state';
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
      console.log('!postDocument1C', res);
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
      const res = await req1C(
        `mark?doc_uid=${doc_uid}&dm=${encodeURIComponent(dm)}`,
      );
      console.log('!getDM1CID', res);
      if (res?.status === 200) {
        audio_state.soundSeccess();
        state.setParameters('scan_message', `${dm} добавлен в документ`);
        const confirmGroup = state_1c.groupList1C.find(
          g => g.name === 'confirm',
        );
        const codeID = confirmGroup.list.find(el => el.code === dm);
        if (codeID) {
          const index = confirmGroup.list.indexOf(codeID);
          if (index !== -1) {
            confirmGroup.list.splice(index, 1);
          }
        }

        return res.data;
      }
    } catch (e) {
      try {
        const res = e.response?.data;
        console.error('Ответ от базы 1С', res?.message, res);
        audio_state.soundError();
        if (e?.response) {
          state.setParameters('scan_message', res?.message);
        }
        const checkMDinArray = dm => {
          return state_1c.groupList1C.some(group =>
            group.list.find(g => g.code === dm),
          );
        };
        if (
          !res?.result &&
          !checkMDinArray() &&
          res.apply_to_download !== undefined
        ) {
          console.log('Коды не найдены в 1С ', res, checkMDinArray());
          const _res = await this.getDM1CIDHeader(doc_uid, dm, {
            dmcsrv: `${async_state.server}:${async_state.port}`,
          });
          if (_res) {
            console.log('! _res 1', _res);
            state_1c.updateGroupList1C({
              name: 'pending',
              code: dm,
              message: e.response?.data?.message || '',
            });
            return _res;
          } else {
            console.log('! _res 2', _res);
            // ???? Не срабатывает????
            state_1c.updateGroupList1C({
              name: 'arhive',
              code: dm,
              message: e.response?.data?.message || '',
            });
          }
        } else {
          state_1c.updateGroupList1C({
            name: 'arhive',
            code: dm,
            message: e.response?.data?.message || '',
          });
        }
        return res;
      } catch (e) {
        console.error(e);
      }
    }
  };

  getDM1CIDHeader = async (doc_uid, dm, _headers) => {
    try {
      const res = await req1C(
        `mark?doc_uid=${doc_uid}&dm=${encodeURIComponent(dm)}`,
        {
          headers: _headers,
        },
      );
      if (res?.status === 200) {
        return res.data;
      }
    } catch (e) {
      state_1c.moveToArchive(dm);
      console.error(e.response?.data);
      audio_state.soundError();
      if (e?.response) {
        state.setParameters('scan_message', e.response?.data.message);
      }

      return e.response?.data;
    }
  };

  checkStatusCode = async code => {
    console.log('!checkStatusCode 1');
    try {
      const res = await req1C(
        `mark_status?dm=${encodeURIComponent(code.code)}`,
      );
      console.log('!res checkStatusCode', res);
      // Лист ожидания
      const pendingGroup = state_1c.groupList1C.find(g => g.name === 'pending');
      // Лист архива
      const archiveGroup = state_1c.groupList1C.find(g => g.name === 'arhive');

      // ID кода из листа ожидания
      const pendingCodeID = pendingGroup.list.find(el => el.code === code.code);

      if (res) {
        // подготавливаем функцию для переноса из листа ожидания в лист архивный
        const moveFromPandingToArchive = () => {
          const index = pendingGroup.list.indexOf(pendingCodeID);
          if (index !== -1) {
            pendingGroup.list.splice(index, 1);
            archiveGroup.list.push({
              code: code.code,
              message: res.data.message,
            });
          }
        };

        if (res.data.status !== 'failed') {
          const confirmGroup = state_1c.groupList1C.find(
            g => g.name === 'confirm',
          );

          if (res.data.status === 'not_found' || res.data.status === 'error') {
            // const index = pendingGroup.list.indexOf(pendingCodeID);
            // if (index !== -1) {
            //   pendingGroup.list.splice(index, 1);
            //   archiveGroup.list.push({
            //     code: code.code,
            //     message: res.data.message,
            //   });
            // }
            moveFromPandingToArchive();
          }
          if (res.data.status === 'done') {
            const index = pendingGroup.list.indexOf(pendingCodeID);
            if (index !== -1) {
              pendingGroup.list.splice(index, 1);
              confirmGroup.list.push(code);
            }
          }
        } else {
          moveFromPandingToArchive();
          // state.setParameters('scan_message', res.data.message);
          // const index = pendingGroup.list.indexOf(pendingCodeID);
          // if (index !== -1) {
          //   pendingGroup.list.splice(index, 1);
          //   archiveGroup.list.push({
          //     code: code.code,
          //     message: res.data.message,
          //   });
          // }
        }
      }
    } catch (e) {
      state_1c.moveToArchive(code.code, e.response?.data.message);
      console.error(
        'Не удалось проверить статус кода',
        code.code,
        e.response?.data,
        e.response,
      );
    }
  };

  deleteDM1CID = async dm => {
    const res = await req1C.delete(
      `mark?doc_uid=${state_1c.document_1c.doc_uid}&dm=${encodeURIComponent(
        dm,
      )}`,
    );
    if (res?.status === 200) {
      state_1c.updateCountDocument1C(res.data);
      const secuccesseGroup = state_1c.groupList1C.find(
        g => g.name === 'secuccesse',
      );
      const secuccesseCodeID = secuccesseGroup.list.find(el => el.code === dm);
      const index = secuccesseGroup.list.indexOf(secuccesseCodeID);
      if (index !== -1) {
        secuccesseGroup.list.splice(index, 1);
      }
    }
  };
}
export default new apiRequest1c();
