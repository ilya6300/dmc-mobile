import React from 'react';

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

import { mastBlue, normalizeElementColor } from '../../style/var_style';

import { observer } from 'mobx-react-lite';

import PublicCss from '../../style/PublicCss';

import async_state from '../service/state/async_state';
import state from '../service/state/state';



export const ColorSelected = observer(() => {

  const selectedColor = normalizeElementColor(async_state.element_color);



  const styles = StyleSheet.create({

    text: {

      color: mastBlue,

      fontSize: 17,

      marginBottom: 20,

      width: state.wDisplay * 0.5,

      alignContent: 'center',

      justifyContent: 'center',

      height: 20,

    },

    colorBoxContainer: {

      flexDirection: 'row',

      gap: 3,

      flexWrap: 'wrap',

      height: 65,

      width: 90,

    },

    colorBox: {

      width: 25,

      height: 25,

      borderRadius: 3,

    },

    colorBoxSelected: {

      borderWidth: 2,

      borderColor: '#000000',

    },

  });



  const colorList = [

    { color: '#2196f3' },

    { color: '#FF9800' },

    { color: '#ff2e2c' },

    { color: '#28ad0d' },

    { color: '#673AB7' },

    { color: '#ff3bf7' },

  ];



  const onSelectColor = color => {

    async_state.getStoreData('element_color', color);

  };



  return (

    <View style={PublicCss.styles.btnContainer_sb}>

      <Text style={styles.text}>Цвет элементов</Text>

      <View style={styles.colorBoxContainer}>

        {colorList.map(item => {

          const isSelected =

            normalizeElementColor(item.color) === selectedColor;

          return (

            <TouchableOpacity

              key={item.color}

              accessibilityRole="button"

              onPress={() => onSelectColor(item.color)}

              style={[

                styles.colorBox,

                { backgroundColor: item.color },

                isSelected && styles.colorBoxSelected,

              ]}

            />

          );

        })}

      </View>

    </View>

  );

});


