import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { error } from '../../../../../style/var_style';
import { parseErrorSections } from '../utils/stepPresentation';

export const ErrorDetailCard = ({ step, onCopy }) => {
  const [expanded, setExpanded] = useState(false);
  const sections = parseErrorSections(step?.errorDetail || step?.message || '');
  const reason = sections.find(s => s.title === 'Причина')?.content || step?.message;

  if (!step) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Text style={styles.reasonLabel}>Причина</Text>
      <Text style={styles.reason} numberOfLines={expanded ? undefined : 2}>
        {reason}
      </Text>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.linkBtn}
          onPress={() => setExpanded(!expanded)}
        >
          <Text style={styles.linkText}>
            {expanded ? 'Скрыть ▲' : 'Подробнее ▼'}
          </Text>
        </TouchableOpacity>
        {onCopy ? (
          <TouchableOpacity style={styles.linkBtn} onPress={() => onCopy(step)}>
            <Text style={styles.linkText}>Скопировать ошибку</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {expanded ? (
        <View style={styles.details}>
          {sections
            .filter(section => section.title !== 'Причина')
            .map(section => (
              <View key={section.title} style={styles.section}>
                <Text style={styles.sectionTitle}>{section.title}</Text>
                <Text style={styles.sectionContent}>{section.content}</Text>
              </View>
            ))}
          {step.errorDetail && sections.length <= 1 ? (
            <Text style={styles.sectionContent}>{step.errorDetail}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginTop: 6,
    padding: 8,
    backgroundColor: '#fff5f5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f5c6cb',
  },
  reasonLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#666',
    marginBottom: 2,
  },
  reason: {
    fontSize: 12,
    color: error,
    fontWeight: '600',
    lineHeight: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 6,
  },
  linkBtn: {
    paddingVertical: 2,
  },
  linkText: {
    fontSize: 11,
    color: '#1565c0',
    fontWeight: '600',
  },
  details: {
    marginTop: 8,
    gap: 8,
  },
  section: {
    gap: 2,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#555',
  },
  sectionContent: {
    fontSize: 10,
    color: '#333',
    lineHeight: 14,
    fontFamily: 'monospace',
  },
});
