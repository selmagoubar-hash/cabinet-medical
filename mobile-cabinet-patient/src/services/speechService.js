import { Platform } from 'react-native';

export const speechService = {
  isAvailable() {
    return Platform.OS !== 'web';
  },
  async startListening() {
    return {
      transcript: '',
      message: 'Installez @react-native-voice/voice dans un build natif pour activer la reconnaissance vocale.',
    };
  },
  async speak(text) {
    return text;
  },
};
