import { View, StyleSheet } from 'react-native';
import React, { useEffect, useState, useCallback } from 'react';
import state_structure_dm from '../service/state/state_structure_dm';
import state from '../service/state/state';
import { observer } from 'mobx-react-lite';
import { MyText } from '../UI/MyText';
import { error, tasksGreen, whiteBack } from '../../style/var_style';
import { ModalUI_v1 } from '../UI/modal/ModalUI_v1';

export const CheckStructureDM = observer(() => {
  const [result, setResult] = useState(null);

  const validateCurrentDm = useCallback(() => {
    if (!state.structureDm.dm) {
      setResult(null);
      return;
    }

    try {
      const validationResult = state_structure_dm.validateDm(
        state.structureDm.dm,
      );
      setResult(validationResult);
    } catch (e) {
      console.error('[CheckStructureDM] Validation error:', e);
      setResult({
        valid: false,
        group_name: 'Ошибка валидации',
        group_id: -1,
        fnc1_present: false,
        error: 'Не удалось проверить код',
        parsed: null,
      });
    }
  }, [state.structureDm.dm]);

  useEffect(() => {
    validateCurrentDm();
  }, [validateCurrentDm]);

  if (result === null) return null;

  return (
    <ModalUI_v1
      flag={result !== null}
      setFlag={() => setResult(null)}
      height={120}
    >
      <View style={styles.container}>
        {/* Статус валидации */}
        <View style={styles.statusRow}>
          <MyText
            style={[
              styles.statusText,
              {
                color: result.valid ? tasksGreen : error,
              },
            ]}
          >
            {result.valid ? '✓ Код проверен!' : '✗ Код невалиден'}
          </MyText>
        </View>

        {/* Товарная группа */}
        {/* <View style={styles.infoRow}>
          <MyText style={[styles.label, { color: whiteBack }]}>
            Товарная группа:
          </MyText>
          <MyText
            style={[styles.value, { color: result.valid ? whiteBack : error }]}
          >
            {result.group_name}
          </MyText>
        </View> */}

        {/* FNC1 статус */}
        <View style={styles.infoRow}>
          <MyText style={[styles.label, { color: whiteBack }]}>FNC1:</MyText>
          <MyText
            style={[
              styles.value,
              { color: result.fnc1_present ? tasksGreen : error },
            ]}
          >
            {result.fnc1_present ? 'Присутствует' : 'Отсутствует'}
          </MyText>
        </View>

        {/* GTIN */}
        {result.parsed?.gtin && (
          <View style={styles.infoRow}>
            <MyText style={[styles.label, { color: whiteBack }]}>GTIN:</MyText>
            <MyText style={[styles.value, { color: whiteBack }]}>
              {result.parsed.gtin}
            </MyText>
          </View>
        )}

        {/* Серийный номер */}
        {/* {result.parsed?.serial && (
          <View style={styles.infoRow}>
            <MyText style={[styles.label, { color: whiteBack }]}>
              Серийный номер:
            </MyText>
            <MyText style={[styles.value, { color: whiteBack }]}>
              {result.parsed.serial}
            </MyText>
          </View>
        )} */}

        {/* Ошибка */}
        {result.error && !result.valid && (
          <View style={styles.errorRow}>
            <MyText style={[styles.errorText, { color: error }]}>
              {result.error}
            </MyText>
          </View>
        )}
      </View>
    </ModalUI_v1>
  );
});

const styles = StyleSheet.create({
  container: {
    // borderColor: 'red',
    // borderWidth: 1,
    // borderStyle: 'solid',
    width: state.wDisplay * 0.9,
    gap: 4,
  },
  statusRow: {
    marginBottom: 4,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    opacity: 0.8,
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
    flexShrink: 1,
    textAlign: 'right',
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
