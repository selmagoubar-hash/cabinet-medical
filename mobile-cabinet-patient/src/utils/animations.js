import { Easing } from 'react-native-reanimated';

export const timing = {
  duration: 280,
  easing: Easing.out(Easing.cubic),
};

export const spring = {
  damping: 16,
  stiffness: 150,
  mass: 0.8,
};
