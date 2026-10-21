import { View, Text, Pressable, StyleSheet } from 'react-native';
import React, { useLayoutEffect, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { tasksGreen, whiteBack } from '../../style/var_style';
import state from '../service/state/state';
import apiRequest from '../service/api/api.request';
import PublicCss from '../../style/PublicCss';

// Моё
// export const ItemSet = observer(props => {
//   const [set, setSet] = useState(null);
//   const getSet = async () => {
//     const res = await apiRequest.getSetCount(props.t.product.gtin);
//     if (res) {
//       setSet(res);
//     }
//   };
//   useLayoutEffect(() => {
//     getSet();
//   }, []);

//   const RenderSet = () => {
//     if (set !== null)
//       return (
//         <View>
//           {set.map(s => (
//             <View style={styles.setContainer}>
//               <Text style={styles.taskItemText}>{s.name}</Text>
//               <View style={styles.setGtinAmount}>
//                 <Text style={styles.taskItemText}>gtin: {s.gtin}</Text>
//                 <Text style={styles.taskItemText}>кол-во: {s.amount}</Text>
//               </View>
//             </View>
//           ))}
//         </View>
//       );
//   };

//   if (props.t.product.type === 'BUNDLE') {
//     return (
//       <Pressable
//         style={styles.taskItemContainer}
//         onPress={() => props.assemblySet(props.t)}>
//         <View style={styles.taskItemHeader}>
//           <Text style={styles.taskItemText}>#{props.t.taskid}</Text>
//           <Text style={styles.taskItemTextStatus}>
//             {props.t.status === 60
//               ? 'Готово к ручной сборке агрегатов'
//               : 'Идёт процесс сборки агрегатов'}
//           </Text>
//         </View>
//         <View style={styles.taskItemBody}>
//           <View style={styles.taskItemBodyProduction}>
//             <Text style={styles.taskItemTextProduction}>
//               {props.t.product.name}
//             </Text>
//           </View>
//           <View>
//             <Text style={styles.taskItemText}>Состав набора:</Text>
//             {set !== null ? <RenderSet /> : <Text>Наборы не найдены</Text>}
//           </View>
//         </View>
//       </Pressable>
//     );
//   }
// });

// const styles = StyleSheet.create({
//   taskItemContainer: {
//     marginBottom: 8,
//     backgroundColor: tasksGreen,
//     paddingLeft: 8,
//     paddingRight: 8,
//     paddingBottom: 12,
//     paddingTop: 12,
//     gap: 3,
//     borderRadius: 15,
//     width: state.wDisplay * 0.9,
//   },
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
//   taskItemBody: {
//     backgroundColor: whiteBack,
//     borderTopLeftRadius: 5,
//     borderTopRightRadius: 5,
//     borderBottomLeftRadius: 15,
//     borderBottomRightRadius: 15,
//     padding: 10,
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
//     fontSize: 11.5,
//   },
//   taskItemTextProduction: {
//     color: 'black',
//     fontSize: 16,
//   },
//   setContainer: {
//     marginTop: 5,
//   },
//   setGtinAmount: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//   },
// });

// Гемени 1
const STATUS_CONFIG = {
  60: { text: 'Готов к ручной сборке агрегатов', color: tasksGreen },
  default: { text: 'Идёт процесс сборки агрегатов', color: '#3B82F6' }, // Синий для активного процесса
};

export const ItemSet = observer(props => {
  const [set, setSet] = useState(null);

  const getSet = async () => {
    const res = await apiRequest.getSetCount(props.t.product.gtin);
    if (res) {
      setSet(res);
    }
  };

  useLayoutEffect(() => {
    getSet();
  }, []);

  // Если тип продукта не BUNDLE, ничего не рендерим
  if (props.t.product.type !== 'BUNDLE' || !props.t.use_printed_dm) return null;

  const currentStatus = STATUS_CONFIG[props.t.status] || STATUS_CONFIG.default;

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: currentStatus.color, width: state.wDisplay * 0.9 },
        // pressed && styles.cardPressed,
        PublicCss.styles.containerTasksList,
      ]}
      onPress={() => props.assemblySet(props.t)}
    >
      {/* Шапка карточки: Номер задания и бейдж статуса */}
      <View style={styles.header}>
        <Text style={styles.taskId}>Задание: #{props.t.taskid}</Text>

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

      {/* Тело карточки: Название продукта */}
      <View style={styles.body}>
        <View style={styles.productBlock}>
          <Text style={styles.productName}>{props.t.product.name}</Text>
        </View>

        {/* Секция: Состав набора */}
        <View style={styles.setSection}>
          <Text style={styles.sectionLabel}>Состав набора:</Text>

          {set !== null ? (
            <View style={styles.setList}>
              {set.map((s, index) => (
                <View style={styles.setItemCard} key={s.gtin || index}>
                  <Text style={styles.setItemName}>{s.name}</Text>
                  <View style={styles.setItemDetails}>
                    <Text style={styles.setItemMeta}>gtin: {s.gtin}</Text>
                    <Text style={styles.setItemAmount}>
                      кол-во: <Text style={styles.boldText}>{s.amount}</Text>
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>Наборы не найдены</Text>
          )}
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
    padding: 10,
    borderLeftWidth: 4, // Фирменная цветная полоса слева
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    alignSelf: 'center', // Центрируем саму карточку на экране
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
    gap: 6,
  },
  productBlock: {
    marginTop: 2,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    lineHeight: 18,
  },
  setSection: {
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 6,
  },
  sectionLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  setList: {
    gap: 4, // Компактные зазоры между вложенными плашками продуктов
  },
  setItemCard: {
    backgroundColor: '#F9FAFB', // Выделение вложенного элемента легким фоном
    padding: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  setItemName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 2,
  },
  setItemDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  setItemMeta: {
    fontSize: 11,
    color: '#6B7280',
  },
  setItemAmount: {
    fontSize: 11,
    color: '#6B7280',
  },
  boldText: {
    fontWeight: '700',
    color: '#1F2937',
  },
  emptyText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontStyle: 'italic',
    paddingVertical: 2,
  },
});
