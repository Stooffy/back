import { pool } from '../../../database/index.js';
import { parsePositiveInt } from '../utils.js';

export const handleProduct = async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id, 0);
    if (id === 0) {
      return res.status(400).json({ success: false, message: 'Неверный ID товара' });
    }

    const [rows] = await pool.query(
      `
      SELECT
        p.id,
        p.name,
        p.description,
        p.price,
        p.height_cm,
        p.width_cm,
        p.depth_cm,
        p.material_corpus,
        p.material_facade,
        p.weight_kg,
        p.country,
        c.id AS category_id,
        c.name AS category_name,
        c.slug AS category_slug,
        (
          SELECT pi.image_url
          FROM product_images pi
          WHERE pi.product_id = p.id
          ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
          LIMIT 1
        ) AS primary_image_url
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
      `,
      [id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Товар не найден' });
    }

    const [imageRows] = await pool.query(
      `
      SELECT image_url
      FROM product_images
      WHERE product_id = ?
      ORDER BY is_primary DESC, sort_order ASC, id ASC
      `,
      [id],
    );

    const item = rows[0];
    const imageUrls = imageRows
      .map((img) => img.image_url)
      .filter((url) => typeof url === 'string' && url.length > 0);

    const data = {
      id: Number(item.id),
      name: item.name,
      description: item.description,
      price: Number(item.price),
      heightCm: item.height_cm != null ? Number(item.height_cm) : null,
      widthCm: item.width_cm != null ? Number(item.width_cm) : null,
      depthCm: item.depth_cm != null ? Number(item.depth_cm) : null,
      materialCorpus: item.material_corpus,
      materialFacade: item.material_facade,
      weightKg: item.weight_kg != null ? Number(item.weight_kg) : null,
      country: item.country,
      category: {
        id: Number(item.category_id),
        name: item.category_name,
        slug: item.category_slug,
      },
      primaryImageUrl: item.primary_image_url,
      imageUrls,
    };

    return res.json({ success: true, data });
  } catch (error) {
    console.error('Product request error:', error);
    return res.status(500).json({ success: false, message: 'Ошибка получения товара' });
  }
};
