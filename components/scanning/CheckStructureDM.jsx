import { View, StyleSheet } from 'react-native';
import React from 'react';
import state from '../service/state/state';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import {
  error,
  my_lite_grey,
  tasksGreen,
  whiteBack,
} from '../../style/var_style';
import { ModalUI_v1 } from '../UI/modal/ModalUI_v1';
import { LoaderBlueRow } from '../UI/LoaderBlueRow';

const MARKING_TYPES = ['DM', 'KIGU', 'MARKING'];
const GS_CHAR = '\x1D';

const formatCodeForDisplay = code =>
  code ? code.replace(new RegExp(GS_CHAR, 'g'), '(GS)') : '';

export const CheckStructureDM = observer(() => {
  const { dm, flag, identifyResult, crpt } = state.structureDm;

  if (!flag || !identifyResult) return null;

  const isMarkingType = MARKING_TYPES.includes(identifyResult.type);
  const structure = identifyResult.structure;

  const getValidDisplay = () => {
    if (identifyResult.valid === null) {
      return { text: '— не применяется', color: my_lite_grey };
    }
    if (identifyResult.valid) {
      return { text: 'Да', color: tasksGreen };
    }
    return { text: 'Нет', color: error };
  };

  const validDisplay = getValidDisplay();

  const closePanel = () => {
    state.setParametersStructureDM({ flag: false });
  };

  return (
    <ModalUI_v1 blocking={false} flag={flag} setFlag={closePanel}>
      <View style={styles.container}>
        <View style={styles.infoRow}>
          <MyText style={[styles.label, { color: whiteBack }]}>Код:</MyText>
          <MyText
            style={[styles.value, styles.codeValue, { color: whiteBack }]}
            numberOfLines={3}
            ellipsizeMode="tail"
          >
            {formatCodeForDisplay(dm)}
          </MyText>
        </View>

        <View style={styles.infoRow}>
          <MyText style={[styles.label, { color: whiteBack }]}>
            Тип кода:
          </MyText>
          <MyText style={[styles.value, { color: whiteBack }]}>
            {identifyResult.typeLabel}
          </MyText>
        </View>

        <View style={styles.infoRow}>
          <MyText style={[styles.label, { color: whiteBack }]}>Валиден:</MyText>
          <MyText style={[styles.value, { color: validDisplay.color }]}>
            {validDisplay.text}
          </MyText>
        </View>

        <View style={styles.infoRow}>
          <MyText style={[styles.label, { color: whiteBack }]}>
            Статус в ЦРПТ:
          </MyText>
          <View style={styles.crptValue}>
            <LoaderBlueRow
              crpt={crpt}
              showLabel={false}
              style={{ color: 'white' }}
            />
          </View>
        </View>

        {isMarkingType && structure && (
          <>
            <View style={styles.infoRow}>
              <MyText style={[styles.label, { color: whiteBack }]}>
                FNC1:
              </MyText>
              <MyText
                style={[
                  styles.value,
                  { color: structure.fnc1_present ? tasksGreen : error },
                ]}
              >
                {structure.fnc1_present ? 'Присутствует' : 'Отсутствует'}
              </MyText>
            </View>

            {identifyResult.parsed?.gtin && (
              <View style={styles.infoRow}>
                <MyText style={[styles.label, { color: whiteBack }]}>
                  GTIN:
                </MyText>
                <MyText style={[styles.value, { color: whiteBack }]}>
                  {identifyResult.parsed.gtin}
                </MyText>
              </View>
            )}
          </>
        )}

        {identifyResult.error && identifyResult.valid === false && (
          <View style={styles.errorRow}>
            <MyText style={[styles.errorText, { color: error }]}>
              {identifyResult.error}
            </MyText>
          </View>
        )}
      </View>
    </ModalUI_v1>
  );
});

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    opacity: 0.8,
    flexShrink: 0,
    marginRight: 8,
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
    flexShrink: 1,
    textAlign: 'right',
  },
  codeValue: {
    maxWidth: '65%',
  },
  crptValue: {
    flexShrink: 1,
    alignItems: 'flex-end',
  },
  errorRow: {
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: error,
  },
  errorText: {
    fontSize: 13,
    fontStyle: 'italic',
  },
});
