import {View, Text, Pressable, StyleSheet} from 'react-native';
import React from 'react';
import {whiteBack} from '../../style/var_style';
import PublicCss from '../../style/PublicCss';

export const ItemTasks = props => {
  const ComponentFilter = () => {
    return <View></View>;
  };

  return (
    <Pressable
      style={PublicCss.styles.taskContainer}
      onPress={() => props.goTask(props.task)}>
      <View style={styles.taskItemHeader}>
        <View style={styles.taskItemHeaderID}>
          <Text style={styles.taskItemText}>#</Text>
          <Text style={styles.taskItemText}>{props.task.taskid}</Text>
        </View>
        {props.task.status === 6 ? (
          <View>
            <Text style={styles.taskItemTextStatus}>
              Готов к сериализации на линии
            </Text>
          </View>
        ) : (
          <></>
        )}
        {props.task.status === 7 ? (
          <View>
            <Text style={styles.taskItemTextStatus}>
              Идёт процесс сериализации на линии
            </Text>
          </View>
        ) : (
          <></>
        )}
      </View>
      <View style={PublicCss.styles.taskItemBody}>
        <View style={styles.taskItemBodyGtin}>
          <Text style={styles.taskItemText}>GTIN:</Text>
          <Text style={styles.taskItemText}>{props.task.product.gtin}</Text>
        </View>
        <View style={styles.taskItemBodyProduction}>
          <Text style={styles.taskItemTextProduction}>
            {props.task.product.name}
          </Text>
        </View>
        <View style={styles.taskItemBodyGtin}>
          <Text style={styles.taskItemText}>
            количество: {props.task.amount}
          </Text>
          <Text style={styles.taskItemText}>
            выполнено: {props.task.count.verified}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  taskItemHeader: {
    backgroundColor: whiteBack,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  taskItemHeaderID: {
    flexDirection: 'row',
  },
  taskItemBodyGtin: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  taskItemBodyProduction: {
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 5,
  },
  taskItemText: {
    color: 'black',
  },
  taskItemTextStatus: {
    color: 'black',
    fontSize: 13,
  },
  taskItemTextProduction: {
    color: 'black',
    fontSize: 16,
  },
});
