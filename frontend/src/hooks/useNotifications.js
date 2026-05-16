import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { requestPushPermission, sendEmailReminder, sendSmsReminder } from '../services/notificationService';

export const useNotifications = () => {
  const [loading, setLoading] = useState(false);
  const [permission, setPermission] = useState(() => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission));

  const enablePush = useCallback(async () => {
    setLoading(true);
    try {
      const result = await requestPushPermission();
      setPermission(result.permission);
      if (result.permission === 'granted') toast.success('Notifications activées');
      return result;
    } catch (error) {
      toast.error('Activation des notifications impossible');
      return { permission: 'denied', token: null, error };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    permission,
    enablePush,
    sendEmailReminder,
    sendSmsReminder,
  };
};
