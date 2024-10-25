import SoundPlayer from 'react-native-sound-player';

class audio_state {
  soundSeccess = () => {
    SoundPlayer.playSoundFile('success', 'mp3');
  };

  soundError = async () => {
    SoundPlayer.playSoundFile('error', 'wav');
  };
}
export default new audio_state();
