// моё
// import {View, Text, Pressable, StyleSheet} from 'react-native';
// import React from 'react';
// import {whiteBack} from '../../style/var_style';
// import PublicCss from '../../style/PublicCss';

// export const ItemTasks = props => {
//   const ComponentFilter = () => {
//     return <View></View>;
//   };

//   return (
//     <Pressable
//       style={PublicCss.styles.taskContainer}
//       onPress={() => props.goTask(props.task)}>
//       <View style={styles.taskItemHeader}>
//         <View style={styles.taskItemHeaderID}>
//           <Text style={styles.taskItemText}></Text>
//           <Text style={styles.taskItemText}>{props.task.taskid}</Text>
//         </View>
//         {props.task.status === 6 ? (
//           <View>
//             <Text style={styles.taskItemTextStatus}>
//               Готов к сериализации на линии
//             </Text>
//           </View>
//         ) : (
//           <></>
//         )}
//         {props.task.status === 7 ? (
//           <View>
//             <Text style={styles.taskItemTextStatus}>
//               Идёт процесс сериализации на линии
//             </Text>
//           </View>
//         ) : (
//           <></>
//         )}
//       </View>
//       <View style={PublicCss.styles.taskItemBody}>
//         <View style={styles.taskItemBodyGtin}>
//           <Text style={styles.taskItemText}>GTIN:</Text>
//           <Text style={styles.taskItemText}>{props.task.product.gtin}</Text>
//         </View>
//         <View style={styles.taskItemBodyProduction}>
//           <Text style={styles.taskItemTextProduction}>
//             {props.task.product.name}
//           </Text>
//         </View>
//         <View style={styles.taskItemBodyGtin}>
//           <Text style={styles.taskItemText}>
//             количество: {props.task.amount}
//           </Text>
//           <Text style={styles.taskItemText}>
//             выполнено: {props.task.count.verified}
//           </Text>
//         </View>
//       </View>
//     </Pressable>
//   );
// };

// const styles = StyleSheet.create({
//   taskItemHeader: {
//     backgroundColor: whiteBack,
//     borderTopLeftRadius: 15,
//     borderTopRightRadius: 15,
//     borderBottomLeftRadius: 5,
//     borderBottomRightRadius: 5,
//     padding: 10,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },

//   taskItemHeaderID: {
//     flexDirection: 'row',
//   },
//   taskItemBodyGtin: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
//   taskItemBodyProduction: {
//     alignItems: 'center',
//     marginBottom: 15,
//     marginTop: 5,
//   },
//   taskItemText: {
//     color: 'black',
//   },
//   taskItemTextStatus: {
//     color: 'black',
//     fontSize: 13,
//   },
//   taskItemTextProduction: {
//     color: 'black',
//     fontSize: 16,
//   },
// });
// гемени 1
// import React from 'react';
// import { Pressable, StyleSheet, Text, View } from 'react-native';

// // Конфигурация статусов для задач
// const TASK_STATUSES = {
//   6: { text: 'Готов к сериализации на линии', color: '#22C55E' }, // Приятный зеленый
//   7: { text: 'Идёт процесс сериализации на линии', color: '#3B82F6' }, // Приятный синий
//   default: { text: 'В обработке', color: '#9CA3AF' },
// };

// export const ItemTasks = React.memo(({ task, goTask }) => {
//   // Получаем текущие настройки статуса на основе task.status
//   const currentStatus = TASK_STATUSES[task.status] || TASK_STATUSES.default;

//   return (
//     <Pressable
//       onPress={() => goTask(task)}
//       style={({ pressed }) => [
//         styles.card,
//         { borderLeftColor: currentStatus.color }, // Акцентная цветная полоса слева
//         pressed && styles.cardPressed,
//       ]}
//     >
//       {/* Шапка карточки: ID задачи и компактный статус-бейдж */}
//       <View style={styles.header}>
//         <Text style={styles.taskId}>ID: {task.taskid}</Text>

//         <View style={styles.badgeRow}>
//           <View
//             style={[
//               styles.badge,
//               { backgroundColor: currentStatus.color + '15' },
//             ]}
//           >
//             <View
//               style={[
//                 styles.badgeDot,
//                 { backgroundColor: currentStatus.color },
//               ]}
//             />
//             <Text style={[styles.badgeText, { color: currentStatus.color }]}>
//               {currentStatus.text}
//             </Text>
//           </View>
//         </View>
//       </View>

//       {/* Тело карточки с основными данными */}
//       <View style={styles.body}>
//         {/* Строка с названием номенклатуры (крупный и жирный текст) */}
//         <Text style={styles.productName}>{task.product.name}</Text>

//         {/* Строка GTIN */}
//         <View style={styles.row}>
//           <Text style={styles.label}>GTIN</Text>
//           <Text style={styles.value} numberOfLines={1}>
//             {task.product.gtin}
//           </Text>
//         </View>

//         {/* Нижняя строчка с результатами подсчета */}
//         <View style={styles.counterRow}>
//           <View style={styles.counterItem}>
//             <Text style={styles.counterLabel}>Количество</Text>
//             <Text style={styles.counterValue}>{task.amount}</Text>
//           </View>
//           <View style={styles.counterItem}>
//             <Text style={styles.counterLabel}>Выполнено</Text>
//             <Text
//               style={[
//                 styles.counterValue,
//                 {
//                   color:
//                     task.count.verified > 0 ? currentStatus.color : '#374151',
//                 },
//               ]}
//             >
//               {task.count.verified}
//             </Text>
//           </View>
//         </View>
//       </View>
//     </Pressable>
//   );
// });

// const styles = StyleSheet.create({
//   card: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 12,
//     marginBottom: 8,
//     padding: 10,
//     borderLeftWidth: 5, // Ширина цветной полосы слева
//     shadowColor: '#000000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   cardPressed: {
//     opacity: 0.7,
//   },
//   header: {
//     marginBottom: 6,
//   },
//   taskId: {
//     fontSize: 14,
//     fontWeight: '700',
//     color: '#9CA3AF', // Легкий серый для технического ID
//     marginBottom: 4,
//   },
//   badgeRow: {
//     flexDirection: 'row',
//   },
//   badge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 6,
//     gap: 5,
//   },
//   badgeDot: {
//     width: 6,
//     height: 6,
//     borderRadius: 3,
//   },
//   badgeText: {
//     fontSize: 11,
//     fontWeight: '600',
//   },
//   body: {
//     gap: 5, // Небольшие плотные отступы
//   },
//   productName: {
//     fontSize: 15,
//     fontWeight: '700',
//     color: '#1F2937',
//     lineHeight: 20,
//     marginTop: 2,
//     marginBottom: 4,
//   },
//   row: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     gap: 10,
//   },
//   label: {
//     fontSize: 12,
//     color: '#9CA3AF',
//     fontWeight: '500',
//   },
//   value: {
//     fontSize: 13,
//     color: '#374151',
//     fontWeight: '600',
//     flex: 1,
//     textAlign: 'right',
//   },
//   counterRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     backgroundColor: '#F9FAFB', // Аккуратная легкая плашка для цифр учета
//     padding: 6,
//     borderRadius: 6,
//     marginTop: 4,
//   },
//   counterItem: {
//     alignItems: 'center',
//     flex: 1,
//   },
//   counterLabel: {
//     fontSize: 11,
//     color: '#9CA3AF',
//     fontWeight: '500',
//     marginBottom: 2,
//   },
//   counterValue: {
//     fontSize: 14,
//     fontWeight: '700',
//     color: '#374151',
//   },
// });
// гемени 2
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
          <Text style={styles.productName}>{task.product.name}</Text>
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
