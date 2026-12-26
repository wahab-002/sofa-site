-- =====================================================================
-- fix/trust-pass — Supabase changes FOR REVIEW. NOT RUN.
-- Project: sofa-site (dguwnkkpvzdsneocnrqn)
-- Paste into the Supabase SQL editor only after you have reviewed it.
-- Everything is wrapped in a transaction: run the PREVIEW selects first.
-- =====================================================================

-- ---------- PREVIEW (read-only) ----------
select slug, tagline, description from products
where slug in ('ashton-sofa','oakland-sofa','falcon-sofa','harrison-sofa','sloane-borrius-modular','dino-sofa')
order by slug;

select p.slug, f.name from product_fabrics f join products p on p.id = f.product_id
where f.name in ('Leather','Tech Leather') order by p.slug, f.name;

select p.slug, c.name from product_colours c join products p on p.id = c.product_id
where c.name ilike '%leather%';

-- ---------- CHANGES ----------
begin;

-- 1) Approved copy without unverified material / construction claims
--    (same text the site already shows via lib/productSpecs.ts "copy").
update products set description = 'The Ashton Sofa is designed for real British living rooms, with generous proportions. Available as armchair, 2 seater, 3 seater, 3+2 set, full set and corner.'
  where slug = 'ashton-sofa';
update products set tagline = 'Classic scroll-arm style. Effortlessly cool.',
  description = 'The Oakland brings a traditional scroll-arm silhouette. Available as 2 seater, 3 seater, 3+2 set, full set and corner.'
  where slug = 'oakland-sofa';
update products set description = 'The Falcon Sofa is for those who want a contemporary, clean-lined look. Available as a 3+2 set or corner sofa.'
  where slug = 'falcon-sofa';
update products set description = 'The Harrison Sofa offers a timeless British design at a price that makes sense. Available as armchair, 2 seater, 3 seater, 3+2 set, full set and corner.'
  where slug = 'harrison-sofa';
update products set description = 'The Sloane Borrius is a fully modular sofa system. Build the exact configuration you need, add sections, change the layout, and grow it over time.'
  where slug = 'sloane-borrius-modular';
update products set tagline = 'Everyday comfort.',
  description = 'The Dino brings a contemporary silhouette. Available as armchair, 2 seater, 3 seater, 3+2 set, full set and corner in Beige & Brown or Grey & Black.'
  where slug = 'dino-sofa';

-- 2) Remove unconfirmed leather material rows (11 products carry "Leather"; Oakland carries "Tech Leather").
delete from product_fabrics where name in ('Leather', 'Tech Leather');
--    OPTIONAL (materials are unconfirmed for every model, incl. the shared
--    "Plush Velvet" / "Chenille" defaults). Uncomment to clear them all:
-- delete from product_fabrics;

-- 3) Oakland colour label "Brown (Tech Leather)" -> "Brown"
update product_colours set name = 'Brown' where name = 'Brown (Tech Leather)';

-- Check, then COMMIT (or ROLLBACK if anything looks wrong).
-- commit;
-- rollback;
