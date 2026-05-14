export const required = (value) => String(value || '').trim().length > 0;
export const isEmail = (value) => /\S+@\S+\.\S+/.test(String(value || '').trim());
export const minLength = (value, size) => String(value || '').length >= size;

export const validateLogin = ({ username, password }) => {
  const errors = {};
  if (!required(username)) errors.username = 'Identifiant requis';
  if (!required(password)) errors.password = 'Mot de passe requis';
  return errors;
};

export const validateRegister = (values) => {
  const errors = {};
  if (!required(values.username)) errors.username = 'Identifiant requis';
  if (!isEmail(values.email)) errors.email = 'Email invalide';
  if (!required(values.first_name)) errors.first_name = 'Prénom requis';
  if (!required(values.last_name)) errors.last_name = 'Nom requis';
  if (!minLength(values.password, 8)) errors.password = '8 caractères minimum';
  if (values.password !== values.password2) errors.password2 = 'Les mots de passe ne correspondent pas';
  return errors;
};
