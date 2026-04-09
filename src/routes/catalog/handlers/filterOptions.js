import { pool } from '../../../database/index.js';

export const handleFilterOptions = async (req, res) => {
  try {
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const categoryCondition = categorySlug ? 'WHERE c.slug = ?' : '';
    const categoryParam = categorySlug ? [categorySlug] : [];
    const andCorpus = categorySlug ? 'AND' : 'WHERE';
    const andFacade = categorySlug ? 'AND' : 'WHERE';
    const andCountry = categorySlug ? 'AND' : 'WHERE';

    const [corpusRows] = await pool.query(
      `
      SELECT DISTINCT p.material_corpus
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${categoryCondition}
      ${andCorpus} p.material_corpus IS NOT NULL AND p.material_corpus != ''
      ORDER BY p.material_corpus ASC
      `,
      categoryParam,
    );
    const [facadeRows] = await pool.query(
      `
      SELECT DISTINCT p.material_facade
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${categoryCondition}
      ${andFacade} p.material_facade IS NOT NULL AND p.material_facade != ''
      ORDER BY p.material_facade ASC
      `,
      categoryParam,
    );
    const [countryRows] = await pool.query(
      `
      SELECT DISTINCT p.country
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${categoryCondition}
      ${andCountry} p.country IS NOT NULL AND p.country != ''
      ORDER BY p.country ASC
      `,
      categoryParam,
    );

    return res.json({
      success: true,
      data: {
        materialCorpus: corpusRows.map((r) => r.material_corpus).filter(Boolean),
        materialFacade: facadeRows.map((r) => r.material_facade).filter(Boolean),
        country: countryRows.map((r) => r.country).filter(Boolean),
      },
    });
  } catch (error) {
    console.error('Filter options request error:', error);
    return res.status(500).json({ success: false, message: 'Ошибка получения опций фильтров' });
  }
};
