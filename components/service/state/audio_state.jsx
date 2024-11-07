import SoundPlayer from 'react-native-sound-player';

class audio_state {
  soundSeccess = () => {
    SoundPlayer.playSoundFile('success', 'mp3');
  };

  soundError = async () => {
    SoundPlayer.playSoundFile('error', 'wav');
  };

  soundNoConnection = async () => {
    SoundPlayer.playSoundFile('no_connection', 'mp3');
  };
}
export default new audio_state();
