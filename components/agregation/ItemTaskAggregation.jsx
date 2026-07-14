// гемени
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import state from '../service/state/state';

const TASK_STATUSES = {
  60: { text: 'Готово к ручной сборке агрегатов', color: '#22C55E' },
  61: { text: 'Идёт процесс сборки агрегатов', color: '#3B82F6' },
};

// Чистый CSS-круговой прогресс без внешних библиотек
const PureCSSProgressRing = ({
  verified = 0,
  totalSize = 1,
  color = '#3B82F6',
}) => {
  const progress = Math.min(Math.max(verified / totalSize, 0), 1);
  const degrees = progress * 360;

  // Логика для разделения на две половины круга
  const isMoreThanHalf = degrees > 180;
  const activeDegrees = isMoreThanHalf ? degrees - 180 : degrees;

  return (
    <View style={styles.ringContainer}>
      {/* Фоновое серое кольцо */}
      <View style={styles.ringBackground} />

      {/* Левая половина (активируется, если прогресс > 50%) */}
      <View style={[styles.halfCircleContainer, styles.leftHalf]}>
        <View
          style={[
            styles.halfCircle,
            styles.leftHalfCircle,
            {
              borderColor: color,
              transform: [
                { rotate: `${isMoreThanHalf ? activeDegrees : 0}deg` },
              ],
            },
          ]}
        />
      </View>

      {/* Правая половина (заполняется от 0% до 50%, при >50% остается полностью закрашенной) */}
      <View style={[styles.halfCircleContainer, styles.rightHalf]}>
        <View
          style={[
            styles.halfCircle,
            styles.rightHalfCircle,
            {
              borderColor: color,
              transform: [
                { rotate: `${isMoreThanHalf ? 180 : activeDegrees}deg` },
              ],
            },
          ]}
        />
      </View>

      {/* Внутренний круг для создания эффекта кольца и вывода цифры */}
      <View style={styles.ringInnerCircle}>
        <Text style={[styles.ringText, { color }]}>{verified}</Text>
      </View>
    </View>
  );
};

export const ItemTaskAggregation = React.memo(({ task, goTask }) => {
  const currentStatus = TASK_STATUSES[task.status] || {
    text: 'Статус неизвестен',
    color: '#9CA3AF',
  };

  // Динамически собираем уровни агрегации из dimensions и aggregates

  const aggregateLevels = Object.keys(task.dimensions || {}).map(key => {
    const dim = task.dimensions[key];
    const agg = task.aggregates?.[key] || {};
    // Расчёт количества
    let lvlSize = 0;
    console.log('!task 1', task, key);
    if (Number(key) === 0) {
      console.log('!task 2', task, key, task.amount, agg, dim);
      lvlSize = task.amount / dim.size;
    }
    return {
      levelKey: key,
      name: dim.name || `Уровень ${key}`,
      size: lvlSize || 0,
      verified: agg.verified || 0,
    };
  });

  return (
    <Pressable
      onPress={() => goTask(task)}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: currentStatus.color },
      ]}
    >
      {/* Шапка: ID и Статус */}
      <View style={styles.header}>
        <Text style={styles.taskId}>{task.taskid}</Text>
        <View
          style={[
            styles.badge,
            { backgroundColor: currentStatus.color + '15' },
          ]}
        >
          <View
            style={[styles.badgeDot, { backgroundColor: currentStatus.color }]}
          />
          <Text style={[styles.badgeText, { color: currentStatus.color }]}>
            {currentStatus.text}
          </Text>
        </View>
      </View>

      {/* Информация о товаре */}
      <View style={styles.productBlock}>
        <Text style={styles.productName} numberOfLines={2}>
          {task.product?.name}
        </Text>
        <View style={styles.gtinRow}>
          <Text style={styles.gtinLabel}>GTIN:</Text>
          <Text style={styles.gtinValue}>{task.product?.gtin}</Text>
        </View>
      </View>

      {/* Секция Агрегации с Чистым Круговым Прогрессом */}
      {aggregateLevels.length > 0 && (
        <View style={styles.aggregationSection}>
          <Text style={styles.sectionTitle}>Прогресс агрегации</Text>
          <View style={styles.levelsGrid}>
            {aggregateLevels.map(level => (
              <View key={level.levelKey} style={styles.levelCard}>
                <PureCSSProgressRing
                  verified={level.verified}
                  totalSize={level.size}
                  color={currentStatus.color}
                />
                <View style={styles.levelInfo}>
                  <Text style={styles.levelName} numberOfLines={1}>
                    {level.name}
                  </Text>
                  <Text style={styles.levelCount}>
                    Из скл: <Text style={styles.boldText}>{level.size}</Text>
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginBottom: 10,
    padding: 8,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 3,
    width: state.wDisplay * 0.94,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // marginBottom: 10,
    // gap: 8,
  },
  taskId: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 5,
    maxWidth: '75%',
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  productBlock: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingTop: 10,
    paddingBottom: 5,
    // marginBottom: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    lineHeight: 18,
    marginBottom: 3,
  },
  gtinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gtinLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  gtinValue: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '600',
  },
  aggregationSection: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    // paddingTop: 10,
  },
  sectionTitle: {
    fontSize: 11,
    textTransform: 'uppercase',
    // letterSpacing: 0.5,
    color: '#9CA3AF',
    fontWeight: '700',
    marginBottom: 8,
  },
  levelsGrid: {
    // flexDirection: 'row',
    flexWrap: 'wrap',
    // gap: 8,
  },
  levelCard: {
    flex: 1,
    // minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 10,
    padding: 3,
    gap: 8,
  },
  levelInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  levelName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 2,
  },
  levelCount: {
    fontSize: 11,
    color: '#6B7280',
  },
  boldText: {
    fontWeight: '700',
    color: '#1F2937',
  },

  /* Стили для кастомного CSS лоадера (Размер зафиксирован на 44px, толщина 4px) */
  ringContainer: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringBackground: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 4,
    borderColor: '#E5E7EB',
  },
  halfCircleContainer: {
    position: 'absolute',
    top: 0,
    width: 22,
    height: 44,
    overflow: 'hidden',
  },
  leftHalf: {
    left: 0,
  },
  rightHalf: {
    right: 0,
  },
  halfCircle: {
    position: 'absolute',
    top: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 4,
    borderTopColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  leftHalfCircle: {
    left: 0,
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  rightHalfCircle: {
    right: 0,
  },
  ringInnerCircle: {
    position: 'absolute',
    width: 36, // 44 - 4px (с каждой стороны)
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
