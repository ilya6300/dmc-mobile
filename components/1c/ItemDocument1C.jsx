import { View, Text, Pressable, StyleSheet } from 'react-native';
import React from 'react';
import PublicCss from '../../style/PublicCss';
import {
  mastBlue,
  mastBlue85,
  my_lite_grey,
  tasksGreen,
} from '../../style/var_style';

// export const ItemDocument1C = props => {
//   const dataState = [
//     {
//       name: 'none',
//       text: 'Не взято в работу на этом устройстве',
//       color: tasksGreen,
//     },
//     {
//       name: 'in_work',
//       text: 'В работе на этом устройсте',
//       color: mastBlue85,
//     },
//     {
//       name: 'deferred',
//       text: 'Отложено на этом устройстве',
//       color: mastBlue,
//     },
//     {
//       name: 'done',
//       text: 'Выполнено на этом устройстве',
//       color: my_lite_grey,
//     },
//   ];

//   const styles = StyleSheet.create({
//     rowContainer: {
//       marginBottom: 5,
//       borderBottomColor: dataState.find(
//         s => s.name === props.d.tsd_status_client,
//       ).color,
//       borderBottomWidth: 2,
//       borderBottomStyle: 'solid',
//       fontSize: 13,
//       color: 'black',
//     },
//     textName: {
//       color: 'black',
//       fontSize: 16,
//     },
//     textStatus: {
//       color: 'white',
//       fontSize: 14,
//     },
//   });

//   return (
//     <Pressable
//       onPress={
//         props.d.tsd_status_client !== 'done'
//           ? () => props.viewDocument(props.d)
//           : null
//       }
//       style={[
//         PublicCss.styles.taskContainer,
//         {
//           backgroundColor: dataState.find(
//             s => s.name === props.d.tsd_status_client,
//           ).color,
//         },
//       ]}
//     >
//       <Text style={styles.textStatus}>
//         {dataState.find(s => s.name === props.d.tsd_status_client).text}
//       </Text>
//       <View style={PublicCss.styles.taskItemBody}>
//         <Text style={styles.rowContainer}>
//           <Text style={styles.textName}>{props.d.doc_name}</Text>
//         </Text>
//         <Text style={styles.rowContainer}>
//           Организация: {` `}
//           <Text style={styles.textName}>{props.d.doc_organization}</Text>
//         </Text>
//         <Text style={styles.rowContainer}>
//           Менеджер: <Text style={styles.textName}>{props.d.doc_manager}</Text>
//         </Text>
//         <Text style={styles.rowContainer}>
//           Комментарий:{' '}
//           <Text style={styles.textName}>{props.d.doc_comment}</Text>
//         </Text>
//       </View>
//     </Pressable>
//   );
// };

// гемени в 1
// const DATA_STATE = {
//   none: { text: 'Не взято в работу', color: '#22C55E' }, // Использован приятный пастельный зеленый
//   in_work: { text: 'В работе', color: '#3B82F6' }, // Приятный синий
//   deferred: { text: 'Отложено', color: '#EF4444' }, // Мягкий красный
//   done: { text: 'Выполнено', color: '#9CA3AF' }, // Серый
// };

// export const ItemDocument1C = React.memo(({ d, viewDocument }) => {
//   const currentStatus = DATA_STATE[d.tsd_status_client] || DATA_STATE.none;
//   const isDone = d.tsd_status_client === 'done';

//   return (
//     <Pressable
//       onPress={!isDone ? () => viewDocument(d) : null}
//       style={({ pressed }) => [
//         styles.card,
//         { borderLeftColor: currentStatus.color }, // Тонкая цветная полоса слева
//         pressed && !isDone && styles.cardPressed,
//         isDone && styles.cardDisabled,
//       ]}
//     >
//       {/* Шапка карточки: Название/Номер и Цветной статус-тег */}
//       <View style={styles.header}>
//         <View style={styles.titleContainer}>
//           <Text style={styles.docName} numberOfLines={2}>
//             {d.doc_name || 'Реализация товаров и услуг'}
//           </Text>
//         </View>

//         {/* Компактный аккуратный бейдж статуса */}
//         <View
//           style={[
//             styles.badge,
//             { backgroundColor: currentStatus.color + '15' },
//           ]}
//         >
//           <View
//             style={[styles.badgeDot, { backgroundColor: currentStatus.color }]}
//           />
//           <Text style={[styles.badgeText, { color: currentStatus.color }]}>
//             {currentStatus.text}
//           </Text>
//         </View>
//       </View>

//       {/* Тело карточки с данными */}
//       <View style={styles.body}>
//         <View style={styles.row}>
//           <Text style={styles.label}>Организация</Text>
//           <Text style={styles.value} numberOfLines={1}>
//             {d.doc_organization}
//           </Text>
//         </View>

//         <View style={styles.row}>
//           <Text style={styles.label}>Менеджер</Text>
//           <Text style={styles.value} numberOfLines={1}>
//             {d.doc_manager}
//           </Text>
//         </View>

//         {/* Блок комментария показывается, только если он есть */}
//         {d.doc_comment ? (
//           <View style={styles.commentBlock}>
//             <Text style={styles.commentLabel}>Комментарий:</Text>
//             <Text style={styles.commentText}>{d.doc_comment}</Text>
//           </View>
//         ) : null}
//       </View>
//     </Pressable>
//   );
// });

// const styles = StyleSheet.create({
//   card: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 16,
//     marginBottom: 12,
//     padding: 16,
//     borderLeftWidth: 5, // Индикатор статуса слева карточки
//     // Мягкая тень для iOS
//     shadowColor: '#000000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.06,
//     shadowRadius: 8,
//     // Тень для Android
//     elevation: 3,
//   },
//   cardPressed: {
//     opacity: 0.7,
//     transform: [{ scale: 0.99 }],
//   },
//   cardDisabled: {
//     opacity: 0.6,
//   },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'flex-start',
//     borderBottomWidth: 1,
//     borderBottomColor: '#F3F4F6',
//     paddingBottom: 12,
//     marginBottom: 12,
//     gap: 12,
//   },
//   titleContainer: {
//     flex: 1,
//   },
//   docName: {
//     fontSize: 16,
//     fontWeight: '700',
//     color: '#1F2937',
//     lineHeight: 22,
//   },
//   badge: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 20,
//     gap: 6,
//   },
//   badgeDot: {
//     width: 6,
//     height: 6,
//     borderRadius: 3,
//   },
//   badgeText: {
//     fontSize: 12,
//     fontWeight: '600',
//   },
//   body: {
//     gap: 10, // Автоматические отступы между строками (работает в современных RN)
//   },
//   row: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     gap: 16,
//   },
//   label: {
//     fontSize: 13,
//     color: '#9CA3AF',
//     fontWeight: '500',
//   },
//   value: {
//     fontSize: 14,
//     color: '#374151',
//     fontWeight: '600',
//     flex: 1,
//     textAlign: 'right',
//   },
//   commentBlock: {
//     marginTop: 4,
//     backgroundColor: '#F9FAFB',
//     padding: 10,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#E5E7EB',
//   },
//   commentLabel: {
//     fontSize: 11,
//     color: '#9CA3AF',
//     fontWeight: '600',
//     textTransform: 'uppercase',
//     marginBottom: 2,
//   },
//   commentText: {
//     fontSize: 13,
//     color: '#4B5563',
//     fontStyle: 'italic',
//   },
// });

// гемени в 2

const DATA_STATE = {
  none: { text: 'Не взято в работу на этом устройстве', color: tasksGreen },
  in_work: { text: 'В работе на этом устройстве', color: mastBlue85 },
  deferred: { text: 'Отложено на этом устройстве', color: mastBlue },
  done: { text: 'Выполнено на этом устройстве', color: my_lite_grey },
};

export const ItemDocument1C = React.memo(({ d, viewDocument }) => {
  const currentStatus = DATA_STATE[d.tsd_status_client] || DATA_STATE.none;
  const isDone = d.tsd_status_client === 'done';

  return (
    <Pressable
      onPress={!isDone ? () => viewDocument(d) : null}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: currentStatus.color },
        // pressed && !isDone && styles.cardPressed,
      ]}
    >
      {/* Шапка карточки */}
      <View style={styles.header}>
        <Text style={[styles.docName, isDone && styles.textDone]}>
          {d.doc_name}
        </Text>

        <View style={styles.badgeRow}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: isDone
                  ? '#F3F4F6'
                  : currentStatus.color + '15',
              },
            ]}
          >
            <View
              style={[
                styles.badgeDot,
                { backgroundColor: currentStatus.color },
              ]}
            />
            <Text
              style={[
                styles.badgeText,
                { color: isDone ? '#6B7280' : currentStatus.color },
              ]}
            >
              {currentStatus.text}
            </Text>
          </View>
        </View>
      </View>

      {/* Тело карточки */}
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.label}>Организация</Text>
          <Text
            style={[styles.value, isDone && styles.textDone]}
            numberOfLines={1}
          >
            {d.doc_organization}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Менеджер</Text>
          <Text
            style={[styles.value, isDone && styles.textDone]}
            numberOfLines={1}
          >
            {d.doc_manager}
          </Text>
        </View>

        {/* Блок комментария */}
        {d.doc_comment ? (
          <View
            style={[styles.commentBlock, isDone && styles.commentBlockDone]}
          >
            <Text style={styles.commentLabel}>Комментарий:</Text>
            <Text style={[styles.commentText, isDone && styles.textDone]}>
              {d.doc_comment}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    padding: 10,
    borderLeftWidth: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 6,
  },
  cardPressed: {
    opacity: 0.7,
  },
  header: {
    marginBottom: 6,
  },
  docName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    lineHeight: 20,
    marginBottom: 4,
  },
  textDone: {
    color: '#6B7280', // Мягкий темно-серый цвет для хорошей читаемости выполненных задач
    fontWeight: '500',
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
  body: {
    gap: 4,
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
  commentBlock: {
    marginTop: 4,
    backgroundColor: '#F9FAFB',
    padding: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  commentBlockDone: {
    backgroundColor: '#F3F4F6',
    borderColor: '#D1D5DB',
  },
  commentLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 1,
  },
  commentText: {
    fontSize: 12,
    color: '#4B5563',
    fontStyle: 'italic',
  },
});
