import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { mastBlue65, whiteBack } from '../../../../../style/var_style';

export const CollapsibleSection = ({
  title,
  defaultExpanded = true,
  badge,
  children,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <Text style={styles.title}>{title}</Text>
        <View style={styles.headerRight}>
          {badge ? <Text style={styles.badge}>{badge}</Text> : null}
          <Text style={styles.chevron}>{expanded ? '▼' : '▶'}</Text>
        </View>
      </TouchableOpacity>
      {expanded ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  title: {
    fontWeight: '700',
    fontSize: 14,
    color: '#111',
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    fontSize: 11,
    color: '#555',
    fontWeight: '600',
  },
  chevron: {
    fontSize: 12,
    color: mastBlue65,
    fontWeight: '700',
  },
  body: {
    gap: 8,
  },
});
