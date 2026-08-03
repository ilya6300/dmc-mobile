import { Share } from 'react-native';

export const copyText = async text => {
  try {
    await Share.share({ message: text });
    return true;
  } catch {
    return false;
  }
};
