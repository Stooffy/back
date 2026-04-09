import { Router } from 'express';
import { pool } from '../../database/index.js';
import { RU_PHONE_REGEX, EMAIL_REGEX } from '../../utils/validation.js';

const router = Router();
const CART_REQUIRED_FIELDS = ['name', 'phone', 'items'];
const CART_OPTIONAL_FIELDS = ['email', 'comment'];

router.post('/cart-request', async (req, res) => {
  try {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
    const rawEmail = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const rawComment = typeof req.body?.comment === 'string' ? req.body.comment.trim() : '';
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];

    if (rawName.length < 2 || rawName.length > 40) {
      return res.status(400).json({
        success: false,
        message: 'Имя должно содержать от 2 до 40 символов',
        validation: {
          requiredFields: CART_REQUIRED_FIELDS,
          optionalFields: CART_OPTIONAL_FIELDS,
        },
      });
    }

    if (!RU_PHONE_REGEX.test(rawPhone)) {
      return res.status(400).json({
        success: false,
        message: 'Телефон должен быть в формате РФ',
        validation: {
          requiredFields: CART_REQUIRED_FIELDS,
          optionalFields: CART_OPTIONAL_FIELDS,
        },
      });
    }

    if (rawEmail && !EMAIL_REGEX.test(rawEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Некорректный email',
        validation: {
          requiredFields: CART_REQUIRED_FIELDS,
          optionalFields: CART_OPTIONAL_FIELDS,
        },
      });
    }

    const items = rawItems
      .filter((item) => typeof item === 'object' && item !== null)
      .map((item) => {
        const productId = Number(item.productId);
        const quantity = Number(item.quantity);
        const price = Number(item.price);

        return {
          productId: Number.isFinite(productId) ? productId : 0,
          name: typeof item.name === 'string' ? item.name : '',
          quantity: Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 1,
          price: Number.isFinite(price) && price >= 0 ? price : 0,
        };
      })
      .filter((item) => item.productId > 0 && item.name.length > 0);

    if (items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Корзина пуста. Добавьте товары для оформления заказа.',
        validation: {
          requiredFields: CART_REQUIRED_FIELDS,
          optionalFields: CART_OPTIONAL_FIELDS,
        },
      });
    }

    const [result] = await pool.query(
      'INSERT INTO order_checkout (name, phone, email, comment, items) VALUES (?, ?, ?, ?, ?)',
      [
        rawName,
        rawPhone,
        rawEmail || null,
        rawComment || null,
        JSON.stringify(items),
      ],
    );

    return res.status(201).json({
      success: true,
      data: { id: result.insertId },
    });
  } catch (error) {
    console.error('Cart request error:', error);
    return res.status(500).json({
      success: false,
      message: 'Ошибка оформления заказа',
    });
  }
});

export default router;
