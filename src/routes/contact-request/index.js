import { Router } from 'express';
import { pool } from '../../database/index.js';
import { RU_PHONE_REGEX } from '../../utils/validation.js';

const router = Router();

router.post('/contact-request', async (req, res) => {
  try {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';

    if (rawName.length < 2 || rawName.length > 40) {
      return res.status(400).json({
        success: false,
        message: 'Имя должно содержать от 2 до 40 символов',
      });
    }

    if (!RU_PHONE_REGEX.test(rawPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Телефон должен быть в формате РФ',
      });
    }

    const [result] = await pool.query(
      'INSERT INTO contact_requests (name, phone) VALUES (?, ?)',
      [rawName, rawPhone],
    );

    return res.status(201).json({
      success: true,
      data: { id: result.insertId },
    });
  } catch (error) {
    console.error('Contact request error:', error);
    return res.status(500).json({
      success: false,
      message: 'Ошибка отправки заявки',
    });
  }
});

export default router;
