import { apiPrivate } from './api';

export const requestPushPermission = async () => {
  if (!('Notification' in window)) {
    return { permission: 'unsupported', token: null };
  }
  const permission = await Notification.requestPermission();
  return { permission, token: null };
};

export const sendEmailReminder = async (payload) => {
  try {
    return await apiPrivate.post('/notifications/email/', payload);
  } catch (error) {
    console.warn('Email reminder endpoint unavailable', error);
    throw error;
  }
};

export const sendSmsReminder = async (payload) => {
  try {
    return await apiPrivate.post('/notifications/sms/', payload);
  } catch (error) {
    console.warn('SMS reminder endpoint unavailable', error);
    throw error;
  }
};

export const sendPushReminder = async (payload) => {
  try {
    return await apiPrivate.post('/notifications/push/', payload);
  } catch (error) {
    console.warn('Push reminder endpoint unavailable', error);
    throw error;
  }
};
