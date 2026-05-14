import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { STORAGE_KEYS } from '../utils/constants';
import { storageService } from './storageService';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false }),
});

export const notificationService = {
  async register() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      finalStatus = (await Notifications.requestPermissionsAsync()).status;
    }
    if (finalStatus !== 'granted') return null;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('appointments', {
        name: 'Rendez-vous',
        importance: Notifications.AndroidImportance.HIGH,
      });
    }
    const token = (await Notifications.getExpoPushTokenAsync()).data;
    await storageService.setJson(STORAGE_KEYS.notificationToken, token);
    return token;
  },
  async scheduleAppointmentReminder(appointment) {
    const date = new Date(appointment.date_heure);
    date.setHours(date.getHours() - 2);
    if (date.getTime() <= Date.now()) return null;
    return Notifications.scheduleNotificationAsync({
      content: {
        title: 'Rappel de rendez-vous',
        body: `${appointment.motif || 'Consultation'} à ${new Date(appointment.date_heure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`,
      },
      trigger: date,
    });
  },
};
