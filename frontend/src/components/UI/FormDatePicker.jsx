import React from 'react';
import FormInput from './FormInput';

export default function FormDatePicker(props) {
  return <FormInput type="datetime-local" {...props} />;
}
