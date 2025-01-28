import {StyleSheet} from 'react-native';

class PublicCss {
  styles = StyleSheet.create({
    modalContainer: {
      flex: 1,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 50,
    },
    btnContainer: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-evenly',
    },
  });
}
export default new PublicCss();
