import { pool } from '../../../database/index.js';
import {
  parsePositiveInt,
  parseNonNegativeNumber,
  DEFAULT_PAGE,
  DEFAULT_PER_PAGE,
  MAX_PER_PAGE,
} from '../utils.js';

export const handleCatalogList = async (req, res) => {
  try {
    const page = parsePositiveInt(req.query.page, DEFAULT_PAGE);
    const requestedPerPage = parsePositiveInt(req.query.per_page, DEFAULT_PER_PAGE);
    const perPage = Math.min(requestedPerPage, MAX_PER_PAGE);
    const offset = (page - 1) * perPage;
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const priceMin = parseNonNegativeNumber(req.query.price_min, null);
    const priceMax = parseNonNegativeNumber(req.query.price_max, null);
    const materialCorpus = typeof req.query.material_corpus === 'string'
      ? req.query.material_corpus.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const materialFacade = typeof req.query.material_facade === 'string'
      ? req.query.material_facade.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const country = typeof req.query.country === 'string' ? req.query.country.trim() : '';
    const countries = country ? country.split(',').map((s) => s.trim()).filter(Boolean) : [];
    const heightMin = parseNonNegativeNumber(req.query.height_min, null);
    const heightMax = parseNonNegativeNumber(req.query.height_max, null);
    const widthMin = parseNonNegativeNumber(req.query.width_min, null);
    const widthMax = parseNonNegativeNumber(req.query.width_max, null);
    const depthMin = parseNonNegativeNumber(req.query.depth_min, null);
    const depthMax = parseNonNegativeNumber(req.query.depth_max, null);
    const weightMin = parseNonNegativeNumber(req.query.weight_min, null);
    const weightMax = parseNonNegativeNumber(req.query.weight_max, null);
    const sortParam = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'price_asc';
    const allowedSort = ['price_asc', 'price_desc', 'name_asc'];
    const sortBy = allowedSort.includes(sortParam) ? sortParam : 'price_asc';

    const conditions = [];
    const whereParams = [];

    if (categorySlug) {
      conditions.push('c.slug = ?');
      whereParams.push(categorySlug);
    }
    if (priceMin != null) {
      conditions.push('p.price >= ?');
      whereParams.push(priceMin);
    }
    if (priceMax != null) {
      conditions.push('p.price <= ?');
      whereParams.push(priceMax);
    }
    if (materialCorpus.length > 0) {
      conditions.push(`(${materialCorpus.map(() => 'p.material_corpus LIKE ?').join(' OR ')})`);
      whereParams.push(...materialCorpus.map((m) => `%${m}%`));
    }
    if (materialFacade.length > 0) {
      conditions.push(`(${materialFacade.map(() => 'p.material_facade LIKE ?').join(' OR ')})`);
      whereParams.push(...materialFacade.map((m) => `%${m}%`));
    }
    if (countries.length > 0) {
      conditions.push(`(${countries.map(() => 'p.country = ?').join(' OR ')})`);
      whereParams.push(...countries);
    }
    if (heightMin != null) {
      conditions.push('p.height_cm >= ?');
      whereParams.push(heightMin);
    }
    if (heightMax != null) {
      conditions.push('p.height_cm <= ?');
      whereParams.push(heightMax);
    }
    if (widthMin != null) {
      conditions.push('p.width_cm >= ?');
      whereParams.push(widthMin);
    }
    if (widthMax != null) {
      conditions.push('p.width_cm <= ?');
      whereParams.push(widthMax);
    }
    if (depthMin != null) {
      conditions.push('p.depth_cm >= ?');
      whereParams.push(depthMin);
    }
    if (depthMax != null) {
      conditions.push('p.depth_cm <= ?');
      whereParams.push(depthMax);
    }
    if (weightMin != null) {
      conditions.push('p.weight_kg >= ?');
      whereParams.push(weightMin);
    }
    if (weightMax != null) {
      conditions.push('p.weight_kg <= ?');
      whereParams.push(weightMax);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    let orderClause = 'ORDER BY p.price ASC';
    if (sortBy === 'price_desc') orderClause = 'ORDER BY p.price DESC';
    else if (sortBy === 'name_asc') orderClause = 'ORDER BY p.name ASC';

    const [totalRows] = await pool.query(
      `
      SELECT COUNT(*) AS total
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${whereClause}
      `,
      whereParams,
    );
    const total = Number(totalRows[0]?.total || 0);
    const totalPages = total > 0 ? Math.ceil(total / perPage) : 0;

    const [rows] = await pool.query(
      `
      SELECT
        p.id,
        p.name,
        p.description,
        p.price,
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
      ${whereClause}
      ${orderClause}
      LIMIT ? OFFSET ?
      `,
      [...whereParams, perPage, offset],
    );

    const data = rows.map((item) => ({
      id: Number(item.id),
      name: item.name,
      description: item.description,
      price: Number(item.price),
      category: {
        id: Number(item.category_id),
        name: item.category_name,
        slug: item.category_slug,
      },
      primaryImageUrl: item.primary_image_url,
    }));

    return res.json({
      success: true,
      data,
      meta: {
        page,
        per_page: perPage,
        total,
        total_pages: totalPages,
        category: categorySlug || null,
      },
    });
  } catch (error) {
    console.error('Catalog request error:', error);
    return res.status(500).json({
      success: false,
      message: 'Ошибка получения каталога',
    });
  }
};
