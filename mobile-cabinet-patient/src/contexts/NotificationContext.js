import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { notificationService } from '../services/notificationService';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [pushToken, setPushToken] = useState(null);

  useEffect(() => {
    notificationService.register().then(setPushToken).catch(() => setPushToken(null));
  }, []);

  const value = useMemo(() => ({ pushToken, scheduleAppointmentReminder: notificationService.scheduleAppointmentReminder }), [pushToken]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotifications = () => useContext(NotificationContext);
