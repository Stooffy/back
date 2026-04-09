import { pool } from '../../../database/index.js';

export const handleCategories = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT id, name, slug, image_url
      FROM categories
      ORDER BY sort_order ASC, id ASC
      `,
    );

    const data = rows.map((item) => ({
      id: Number(item.id),
      name: item.name,
      slug: item.slug,
      imageUrl: item.image_url,
    }));

    return res.json({ success: true, data });
  } catch (error) {
    console.error('Catalog categories request error:', error);
    return res.status(500).json({
      success: false,
      message: 'Ошибка получения категорий',
    });
  }
};
