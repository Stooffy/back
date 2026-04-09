-- Добавляет колонку stock_quantity в products
-- Если колонка уже есть, выполните: ALTER TABLE products DROP COLUMN stock_quantity; перед этим скриптом
ALTER TABLE products
ADD COLUMN stock_quantity INT UNSIGNED NOT NULL DEFAULT 0 AFTER price;
