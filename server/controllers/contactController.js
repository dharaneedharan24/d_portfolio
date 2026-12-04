import { Message } from '../models/Message.js';
import { validateContactPayload } from '../middleware/validateRequest.js';
import { sendContactNotification } from '../config/mailer.js';

export const submitContactMessage = async (req, res, next) => {
  try {
    const { isValid, errors, sanitized } = validateContactPayload(req.body || {});
    if (!isValid) {
      return res.status(400).json({
        message: Object.values(errors)[0] || 'Invalid contact form submission.',
        errors,
      });
    }

    const savedMessage = await Message.create(sanitized);

    let notification = { sent: false };
    try {
      notification = await sendContactNotification(sanitized);
    } catch (mailError) {
      console.warn('Contact email notification skipped:', mailError.message);
    }

    res.status(201).json({
      message: 'Message received! Thank you for reaching out.',
      id: savedMessage._id,
      emailNotified: notification.sent,
    });
  } catch (error) {
    next(error);
  }
};
