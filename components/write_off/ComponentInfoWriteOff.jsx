import { View, Text, ScrollView, TextInput } from 'react-native';
import React, { useEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { SelectBlock_v1 } from '../UI/selects/SelectBlock_v1';
import state_write_off from '../service/state/state_write_off';
import { GrayInfo } from '../UI/GrayInfo';

export const ComponentInfoWriteOff = observer(() => {
  const defaultValueDoc = 'Выберете документ';
  const [nameDocument, setNameDocument] = useState(defaultValueDoc);

  const selectAction = e => {
    setNameDocument(defaultValueDoc);
    state_write_off.setParameters('list_documents', null);
    setTimeout(() => {
      state_write_off.setParameters('list_documents', e.date);
      state_write_off.updateWriteOffDocumentInfo('action', e.name);
    }, 10);
  };

  useEffect(() => {
    setNameDocument(nameDocument);
  }, [nameDocument]);

  const selectDocument = e => {
    console.log('selectAction', e);
    state_write_off.updateWriteOffDocumentInfo('documentType', e);
  };

  if (state_write_off.list_action === null) {
    return <GrayInfo text="Не подгрузился список событий для списаиня" />;
  }
  return (
    <View>
      <TextInput
        placeholder="Номер документа"
        defaultValue={state_write_off.write_off.operationBody.docNumber}
        onChangeText={e => state_write_off.updateWriteOff('docNumber', e)}
      />
      <SelectBlock_v1
        list={state_write_off.list_action}
        value="Выберите"
        itemValue="value"
        itemKey="name"
        func={selectAction}
      />
      {/* Список документов (причин вывода из оборота) */}
      {state_write_off.list_documents !== null ? (
        <View>
          <SelectBlock_v1
            list={state_write_off.list_documents}
            value={nameDocument}
            func={selectDocument}
          />
        </View>
      ) : (
        <></>
      )}
      {state_write_off.write_off.operationBody.documentInfo.action ===
      'OTHER' ? (
        <TextInput
          placeholder="Причина списания"
          defaultValue={
            state_write_off.write_off.operationBody.withdrawalTypeOther
          }
          onChangeText={e =>
            state_write_off.updateWriteOffDocumentInfo('withdrawalTypeOther', e)
          }
        />
      ) : (
        <></>
      )}
      {state_write_off.write_off.operationBody.documentInfo.documentType ===
      'OTHER' ? (
        <TextInput
          placeholder="Документ списания"
          defaultValue={
            state_write_off.write_off.operationBody.primaryDocumetCustomName
          }
          onChangeText={e =>
            state_write_off.updateWriteOffDocumentInfo(
              'primaryDocumetCustomName',
              e,
            )
          }
        />
      ) : (
        <></>
      )}
    </View>
  );
});
