-- pricing-update-review.sql
-- DRY-RUN REVIEW ONLY. NOT EXECUTED.
-- Target: Supabase project sofa-site (dguwnkkpvzdsneocnrqn)
-- Safe to run twice (idempotent): UPDATE by slug + exact label, INSERT only WHERE NOT EXISTS.
-- Verification SELECTs run BEFORE ROLLBACK so you can inspect every resulting row safely.
-- Swap ROLLBACK; -> COMMIT; ONLY after you approve the dry-run output.

BEGIN;

CREATE TEMP TABLE pricing_target (
  slug text PRIMARY KEY,
  p_32 int, p_corner int, p_3 int, p_2 int, p_arm int, p_321 int,
  p_coffee int, p_foot int
) ON COMMIT DROP;

INSERT INTO pricing_target VALUES
  ('atalian-sofa',            999, 999, 649, 449, 349, 1299, 249, 199),
  ('olympia-sofa',            999, 999, 649, 449, 349, 1299, 249, 199),
  ('lily-sofa',               899, 899, 589, 409, 299, 1149, 199, 149),
  ('falcon-sofa',             899, 899, 589, 409, 299, 1149, 199, 149),
  ('malibu-sofa',             899, 899, 589, 409, 299, 1149, 199, 149),
  ('harrison-sofa',           899, 899, 589, 409, 299, 1149, 199, 149),
  ('sloane-borrius-modular',  899, 899, 589, 409, 299, 1149, 199, 149),
  ('ashton-sofa',             899, 899, 589, 409, 299, 1149, 199, 149),
  ('oakland-sofa',            899, 899, 589, 409, 299, 1149, 199, 149),
  ('verona-sofa',             649, 649, 439, 309, 279,  899, 179, 129),
  ('dino-sofa',               649, 649, 439, 309, 279,  899, 179, 129);

-- 1. Sloane Borrius: replace 3/4/5/6 Seat Module variants with Lily's 6 combinations & prices
DELETE FROM product_variants v
USING products p
WHERE v.product_id = p.id
  AND p.slug = 'sloane-borrius-modular'
  AND v.label IN ('3 Seat Module', '4 Seat Module', '5 Seat Module', '6 Seat Module');

INSERT INTO product_variants (product_id, label, seats, price_gbp, in_stock, sort_order)
SELECT p.id, x.label, x.seats, x.price, true, x.ord
FROM products p
CROSS JOIN (VALUES
  ('Armchair',       1,  299, 1),
  ('2 Seater',       2,  409, 2),
  ('3 Seater',       3,  589, 3),
  ('3+2 Set',        5,  899, 4),
  ('3+2+1 Full Set', 6, 1149, 5),
  ('Corner',         5,  899, 6)
) AS x(label, seats, price, ord)
WHERE p.slug = 'sloane-borrius-modular'
  AND NOT EXISTS (
    SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.label = x.label
  );

UPDATE products
SET has_corner = true
WHERE slug = 'sloane-borrius-modular'
  AND has_corner IS DISTINCT FROM true;

-- 2. Update existing seating variants across the 11 standard models (no renames)
UPDATE product_variants v
SET price_gbp = CASE v.label
  WHEN '3+2 Set'        THEN t.p_32
  WHEN 'Corner'         THEN t.p_corner
  WHEN '3 Seater'       THEN t.p_3
  WHEN '2 Seater'       THEN t.p_2
  WHEN 'Armchair'       THEN t.p_arm
  WHEN '3+2+1 Full Set' THEN t.p_321
END
FROM products p
JOIN pricing_target t ON t.slug = p.slug
WHERE v.product_id = p.id
  AND v.label IN ('3+2 Set', 'Corner', '3 Seater', '2 Seater', 'Armchair', '3+2+1 Full Set')
  AND v.price_gbp IS DISTINCT FROM (CASE v.label
    WHEN '3+2 Set'        THEN t.p_32
    WHEN 'Corner'         THEN t.p_corner
    WHEN '3 Seater'       THEN t.p_3
    WHEN '2 Seater'       THEN t.p_2
    WHEN 'Armchair'       THEN t.p_arm
    WHEN '3+2+1 Full Set' THEN t.p_321
  END);

-- Any L-shape variants (none exist today) take the model's Corner price
UPDATE product_variants v
SET price_gbp = t.p_corner
FROM products p
JOIN pricing_target t ON t.slug = p.slug
WHERE v.product_id = p.id
  AND v.label ILIKE '%L-shape%'
  AND v.price_gbp IS DISTINCT FROM t.p_corner;

-- Add Corner where missing (every model except Bishop; none missing after step 1)
INSERT INTO product_variants (product_id, label, seats, price_gbp, in_stock, sort_order)
SELECT p.id, 'Corner', 5, t.p_corner, true,
       COALESCE((SELECT MAX(v2.sort_order) FROM product_variants v2 WHERE v2.product_id = p.id), 0) + 1
FROM products p
JOIN pricing_target t ON t.slug = p.slug
WHERE p.slug <> 'bishop-u-shape'
  AND NOT EXISTS (
    SELECT 1 FROM product_variants v WHERE v.product_id = p.id AND v.label = 'Corner'
  );

-- 3. Bishop U-Shape: Standard -> £999, Large -> £1,199 (no Corner, add-ons left unchanged)
UPDATE product_variants v
SET price_gbp = CASE v.label
  WHEN 'Standard U-Shape' THEN 999
  WHEN 'Large U-Shape'    THEN 1199
END
FROM products p
WHERE v.product_id = p.id
  AND p.slug = 'bishop-u-shape'
  AND v.label IN ('Standard U-Shape', 'Large U-Shape')
  AND v.price_gbp IS DISTINCT FROM (CASE v.label
    WHEN 'Standard U-Shape' THEN 999
    WHEN 'Large U-Shape'    THEN 1199
  END);

-- 4. Add-ons across the 11 standard models (keeps existing "Footstool" / "Matching Footstool" names)
UPDATE product_extras e
SET price_gbp = t.p_coffee
FROM products p
JOIN pricing_target t ON t.slug = p.slug
WHERE e.product_id = p.id
  AND e.name = 'Coffee Table'
  AND e.price_gbp IS DISTINCT FROM t.p_coffee;

UPDATE product_extras e
SET price_gbp = t.p_foot
FROM products p
JOIN pricing_target t ON t.slug = p.slug
WHERE e.product_id = p.id
  AND e.name IN ('Footstool', 'Matching Footstool')
  AND e.price_gbp IS DISTINCT FROM t.p_foot;

-- 5. Verona Swivel Chair -> £249 (already exists at £379; INSERT guard ensures idempotency).
--    Dino has no swivel chair, so nothing is updated or inserted for Dino.
UPDATE product_extras e
SET price_gbp = 249
FROM products p
WHERE e.product_id = p.id
  AND p.slug IN ('verona-sofa', 'dino-sofa')
  AND e.name ILIKE '%swivel%'
  AND e.price_gbp IS DISTINCT FROM 249;

INSERT INTO product_extras (product_id, name, price_gbp, in_stock)
SELECT p.id, 'Swivel Chair', 249, true
FROM products p
WHERE p.slug = 'verona-sofa'
  AND NOT EXISTS (
    SELECT 1 FROM product_extras e WHERE e.product_id = p.id AND e.name ILIKE '%swivel%'
  );

-- 6. base_price = cheapest in-stock seating variant (extras are in a separate table)
UPDATE products p
SET base_price = s.min_price
FROM (
  SELECT product_id, MIN(price_gbp) AS min_price
  FROM product_variants
  WHERE in_stock = true
  GROUP BY product_id
) s
WHERE s.product_id = p.id
  AND p.base_price IS DISTINCT FROM s.min_price;

-- =========================================================================
-- VERIFICATION SELECTs (placed BEFORE ROLLBACK for a safe dry run)
-- =========================================================================

-- A. Every product's base_price vs cheapest in-stock variant + has_corner
SELECT p.slug, p.name, p.base_price, p.has_corner,
       (SELECT MIN(v.price_gbp) FROM product_variants v WHERE v.product_id = p.id AND v.in_stock) AS cheapest_variant
FROM products p
ORDER BY p.slug;

-- B. Every variant row after update
SELECT p.slug, v.label, v.seats, v.price_gbp, v.in_stock, v.sort_order
FROM product_variants v
JOIN products p ON p.id = v.product_id
ORDER BY p.slug, v.sort_order, v.label;

-- C. Every extra/add-on row after update
SELECT p.slug, e.name, e.price_gbp, e.in_stock
FROM product_extras e
JOIN products p ON p.id = e.product_id
ORDER BY p.slug, e.name;

-- D. Duplicate checks (both MUST return 0 rows)
SELECT p.slug, v.label, COUNT(*) AS cnt
FROM product_variants v JOIN products p ON p.id = v.product_id
GROUP BY p.slug, v.label HAVING COUNT(*) > 1;

SELECT p.slug, e.name, COUNT(*) AS cnt
FROM product_extras e JOIN products p ON p.id = e.product_id
GROUP BY p.slug, e.name HAVING COUNT(*) > 1;

-- E. Bundle check: no 3+2+1 set may cost more than 3+2 + Armchair (MUST return 0 rows)
SELECT p.slug, f.price_gbp AS full_set, s.price_gbp + a.price_gbp AS parts_total
FROM products p
JOIN product_variants f ON f.product_id = p.id AND f.label = '3+2+1 Full Set'
JOIN product_variants s ON s.product_id = p.id AND s.label = '3+2 Set'
JOIN product_variants a ON a.product_id = p.id AND a.label = 'Armchair'
WHERE f.price_gbp > s.price_gbp + a.price_gbp;

-- Dry-run rollback: leaves live Supabase completely unchanged.
-- Replace ROLLBACK; with COMMIT; only after reviewing the dry-run SELECT output.
ROLLBACK;
