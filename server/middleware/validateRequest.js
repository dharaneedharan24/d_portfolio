import validator from 'validator';

export const isSafeUrl = (value) => {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  return validator.isURL(value, {
    protocols: ['http', 'https'],
    require_protocol: true,
  });
};

export const validateContactPayload = ({ name, email, subject, message }) => {
  const errors = {};

  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim() : '';
  const cleanSubject = typeof subject === 'string' ? subject.trim() : '';
  const cleanMessage = typeof message === 'string' ? message.trim() : '';

  if (cleanName.length < 2 || cleanName.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters.';
  }

  if (!validator.isEmail(cleanEmail)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (cleanSubject.length < 2 || cleanSubject.length > 160) {
    errors.subject = 'Subject must be between 2 and 160 characters.';
  }

  if (cleanMessage.length < 10 || cleanMessage.length > 3000) {
    errors.message = 'Message must be between 10 and 3000 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name: cleanName,
      email: cleanEmail.toLowerCase(),
      subject: cleanSubject,
      message: cleanMessage,
    },
  };
};
