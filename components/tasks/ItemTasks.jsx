import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// Конфигурация статусов для задач (по аналогии со статусами 1С)
const TASK_STATUSES = {
  6: { text: 'Готов к сериализации на линии', color: '#22C55E' }, // Приятный зеленый
  7: { text: 'Идёт процесс сериализации на линии', color: '#3B82F6' }, // Активный синий
};

export const ItemTasks = React.memo(({ task, goTask }) => {
  // Получаем настройки текущего статуса (если статус не 6 и не 7, ставим дефолтный серый)
  const currentStatus = TASK_STATUSES[task.status] || {
    text: 'Статус неизвестен',
    color: '#9CA3AF',
  };

  return (
    <Pressable
      onPress={() => goTask(task)}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: currentStatus.color }, // Аккуратный цветной маркер слева
        // pressed && styles.cardPressed,
      ]}
    >
      {/* Шапка карточки: ID и Текстовый статус под ним */}
      <View style={styles.header}>
        <Text style={styles.taskId}>Задание: {task.taskid}</Text>

        {/* Компактный бейдж статуса на полную строку без обрезания */}
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.badge,
              { backgroundColor: currentStatus.color + '15' },
            ]}
          >
            <View
              style={[
                styles.badgeDot,
                { backgroundColor: currentStatus.color },
              ]}
            />
            <Text style={[styles.badgeText, { color: currentStatus.color }]}>
              {currentStatus.text}
            </Text>
          </View>
        </View>
      </View>

      {/* Тело карточки с данными продукта и счетчиками */}
      <View style={styles.body}>
        {/* Строка GTIN */}
        <View style={styles.row}>
          <Text style={styles.label}>GTIN</Text>
          <Text style={styles.value} numberOfLines={1}>
            {task.product.gtin}
          </Text>
        </View>

        {/* Название продукта (занимает всю ширину, без центрирования) */}
        <View style={styles.productBlock}>
          <Text
            style={styles.productName}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {task.product.name}
          </Text>
        </View>

        {/* Нижняя строчка со счетчиками количества */}
        <View style={styles.countersRow}>
          <View style={styles.counterItem}>
            <Text style={styles.counterLabel}>Количество:</Text>
            <Text style={styles.counterValue}>{task.amount}</Text>
          </View>

          <View style={styles.counterItem}>
            <Text style={styles.counterLabel}>Выполнено:</Text>
            <Text
              style={[
                styles.counterValue,
                task.count.verified > 0 && styles.counterValueActive,
              ]}
            >
              {task.count.verified}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    padding: 10, // Плотный компактный паддинг
    borderLeftWidth: 4, // Толщина левой цветной полосы статуса
    // Мягкие тени
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: '#c3c3c396',
  },
  cardPressed: {
    opacity: 0.7,
  },
  header: {
    marginBottom: 6,
  },
  taskId: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  badgeRow: {
    flexDirection: 'row',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 5,
    flexShrink: 1, // Позволяет тексту корректно переноситься, если экран узкий
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 14,
  },
  body: {
    gap: 4, // Минимальный компактный шаг между блоками
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  label: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  value: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  productBlock: {
    marginTop: 2,
    marginBottom: 2,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    lineHeight: 18,
  },
  countersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 6,
    marginTop: 4,
  },
  counterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  counterLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  counterValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },
  counterValueActive: {
    color: '#22C55E', // Если выполнение больше нуля, подсвечиваем зеленым
  },
});
