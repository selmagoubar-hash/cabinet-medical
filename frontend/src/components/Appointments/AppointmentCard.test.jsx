import { render, screen } from '@testing-library/react';
import AppointmentCard from './AppointmentCard';

test('renders appointment actions', () => {
  render(
    <AppointmentCard
      id={1}
      patient="Patient Test"
      doctor="Dr Test"
      date="15/05/2026"
      time="09:00"
      status="pending"
    />
  );

  expect(screen.getByText('Patient Test')).toBeInTheDocument();
  expect(screen.getByText('Confirm')).toBeInTheDocument();
  expect(screen.getByText('Cancel')).toBeInTheDocument();
});
