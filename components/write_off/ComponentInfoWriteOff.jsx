import {
  View,
  TextInput,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { SelectBlock_v1 } from '../UI/selects/SelectBlock_v1';
import state_write_off from '../service/state/state_write_off';
import { GrayInfo } from '../UI/GrayInfo';
import { BtnStyle } from '../UI/buttons/BtnStyle';
import { DescriptionInfo } from '../UI/wrappes/DescriptionInfo';
import apiRequest from '../service/api/api.request';

export const ComponentInfoWriteOff = observer(() => {
  const defaultValueDoc = 'Выберете документ';
  const [nameDocument, setNameDocument] = useState(defaultValueDoc); // Имя select по
  const [activeSendBtn, setActiveSendBtn] = useState(true); // Активность кнопки отправки первоначального документа

  const selectAction = e => {
    setNameDocument(defaultValueDoc);
    state_write_off.setParameters('list_documents', null);

    setTimeout(() => {
      state_write_off.setParameters(
        'list_documents',
        createStructureDocs(e.date),
      );
      state_write_off.updateWriteOffDocumentInfo('action', e.name);
    }, 10);
  };

  const createStructureDocs = date => {
    const _date = date.map(d => {
      const elementID = state_write_off.list_documents_all.find(
        e => e.name === d,
      );
      if (elementID) {
        return {
          name: elementID.name,
          value: elementID.value,
        };
      }
    });
    console.log('!createStructureDocs', _date);
    return _date;
  };

  useEffect(() => {
    setNameDocument(nameDocument);
  }, [nameDocument]);

  useEffect(() => {
    console.log('!checkActiveDocumentBtn');
    checkActiveDocumentBtn(true);
  }, [
    state_write_off.write_off.operationBody.docNumber,
    state_write_off.write_off.operationBody.documentInfo.action,
    state_write_off.write_off.operationBody.documentInfo.documentType,
    state_write_off.write_off.operationBody.products,
    state_write_off.write_off.operationBody.documentInfo.withdrawalTypeOther,
    state_write_off.write_off.operationBody.documentInfo
      .primaryDocumentCustomName,
  ]);

  const selectDocument = e => {
    state_write_off.updateWriteOffDocumentInfo('documentType', e.name);
  };

  const checkActiveDocumentBtn = () => {
    const errorMessage = () => {
      setActiveSendBtn(true);
      return true;
    };
    if (state_write_off.write_off.operationBody.docNumber === '') {
      return errorMessage();
    }
    if (state_write_off.write_off.operationBody.documentInfo.action === '') {
      return errorMessage();
    }
    if (
      state_write_off.write_off.operationBody.documentInfo.documentType === ''
    ) {
      return errorMessage();
    }
    if (state_write_off.write_off.operationBody.products.length === 0) {
      return errorMessage();
    }
    if (
      state_write_off.write_off.operationBody.documentInfo.action === 'OTHER' &&
      state_write_off.write_off.operationBody.documentInfo
        ?.withdrawalTypeOther === ''
    ) {
      return errorMessage();
    }
    if (
      state_write_off.write_off.operationBody.documentInfo.documentType ===
        'OTHER' &&
      state_write_off.write_off.operationBody.documentInfo
        ?.primaryDocumentCustomName === ''
    ) {
      return errorMessage();
    }

    const err = false;
    setActiveSendBtn(err);
    return err;
  };

  const sendDocument = async () => {
    await apiRequest.writeOff();
  };

  if (state_write_off.list_action === null) {
    return <GrayInfo text="Не подгрузился список событий для списаиня" />;
  }

  return (
    <View>
      <BtnStyle
        style={{ width: '98%' }}
        title="Отправить"
        onPress={sendDocument}
        disabled={activeSendBtn}
      />

      <DescriptionInfo title="Укажите имя документа">
        <TextInput
          placeholder="Номер документа"
          defaultValue={state_write_off.write_off.operationBody.docNumber}
          onChangeText={e => state_write_off.updateWriteOff('docNumber', e)}
        />
      </DescriptionInfo>
      <DescriptionInfo title="Выберите тип документа">
        <SelectBlock_v1
          list={state_write_off.list_action}
          value="Выберите"
          itemValue="value"
          itemKey="name"
          func={selectAction}
        />
      </DescriptionInfo>
      {/* Список документов (причин вывода из оборота) */}
      {state_write_off.list_documents !== null ? (
        <DescriptionInfo title="Укажите причину вывода из оборота">
          <View>
            <SelectBlock_v1
              list={state_write_off.list_documents}
              value={nameDocument}
              func={selectDocument}
              itemValue="value"
              itemKey="name"
            />
          </View>
        </DescriptionInfo>
      ) : (
        <></>
      )}
      {state_write_off.write_off.operationBody.documentInfo.action ===
      'OTHER' ? (
        <DescriptionInfo title="Укажите свой тип документа">
          <TextInput
            placeholder="Причина списания"
            defaultValue={
              state_write_off.write_off.operationBody.withdrawalTypeOther
            }
            onChangeText={e =>
              state_write_off.updateWriteOffDocumentInfo(
                'withdrawalTypeOther',
                e,
              )
            }
          />
        </DescriptionInfo>
      ) : (
        <></>
      )}
      {state_write_off.write_off.operationBody.documentInfo.documentType ===
      'OTHER' ? (
        <DescriptionInfo title="Укажите свою причину вывода из оборота">
          <TextInput
            placeholder="Документ списания"
            defaultValue={
              state_write_off.write_off.operationBody.primaryDocumentCustomName
            }
            onChangeText={e =>
              state_write_off.updateWriteOffDocumentInfo(
                'primaryDocumentCustomName',
                e,
              )
            }
          />
        </DescriptionInfo>
      ) : (
        <></>
      )}
    </View>
  );
});
