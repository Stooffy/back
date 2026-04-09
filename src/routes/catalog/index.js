import { Router } from 'express';
import { handleFilterOptions } from './handlers/filterOptions.js';
import { handleCategories } from './handlers/categories.js';
import { handleCatalogList } from './handlers/list.js';
import { handleProduct } from './handlers/product.js';

const router = Router();

router.get('/catalog/filter-options', handleFilterOptions);
router.get('/catalog/categories', handleCategories);
router.get('/catalog', handleCatalogList);
router.get('/catalog/:id', handleProduct);

export default router;
