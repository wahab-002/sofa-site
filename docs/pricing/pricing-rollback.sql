-- pricing-rollback.sql
-- Generated directly from /workspace/sofa-site-backups/supabase-prices-backup-2026-12-27.json
-- Restores every product base_price/has_corner, every variant (including Sloane's 3/4/5/6 Seat Modules),
-- and every extra back to the exact pre-change live Supabase state.

BEGIN;

-- 1. Restore products.base_price and products.has_corner
UPDATE products SET base_price = 299, has_corner = true WHERE id = '2b2c90d0-c2fc-420d-a191-14676e866eae' AND slug = 'ashton-sofa';
UPDATE products SET base_price = 399, has_corner = true WHERE id = '2e90c096-71a9-49c0-b3f8-f30077341ce2' AND slug = 'atalian-sofa';
UPDATE products SET base_price = 1199, has_corner = false WHERE id = '7b6a7f1d-6d83-47b9-94e7-a646997d34b7' AND slug = 'bishop-u-shape';
UPDATE products SET base_price = 399, has_corner = true WHERE id = 'f73cc0cf-6c64-4ba6-b68c-c9a7c9f66e1f' AND slug = 'dino-sofa';
UPDATE products SET base_price = 849, has_corner = true WHERE id = '5eacc9bd-f46c-4778-84fa-8fbe032a66d5' AND slug = 'falcon-sofa';
UPDATE products SET base_price = 279, has_corner = true WHERE id = 'e77a01be-2769-4a72-a2a3-7307d612a94f' AND slug = 'harrison-sofa';
UPDATE products SET base_price = 399, has_corner = true WHERE id = '49be1ec8-2fe1-4919-9443-88474de58fd7' AND slug = 'lily-sofa';
UPDATE products SET base_price = 849, has_corner = true WHERE id = '815b5bfe-1724-4af3-b83a-d7b6b0f6aef8' AND slug = 'malibu-sofa';
UPDATE products SET base_price = 999, has_corner = true WHERE id = 'ce1e09b0-53c6-4ff5-bf2e-35ff768eeb3c' AND slug = 'oakland-sofa';
UPDATE products SET base_price = 499, has_corner = true WHERE id = 'fff72f70-af02-4d50-ad92-5fa9e034a1f2' AND slug = 'olympia-sofa';
UPDATE products SET base_price = 999, has_corner = false WHERE id = '267941ba-0109-4aed-aac6-dbb11158e003' AND slug = 'sloane-borrius-modular';
UPDATE products SET base_price = 299, has_corner = true WHERE id = 'f3d3e36f-e2c9-4e57-9154-e73b50cdb2c6' AND slug = 'verona-sofa';

-- 2. Remove Sloane Borrius's added standard variants and restore original 3/4/5/6 Seat Modules
DELETE FROM product_variants v USING products p
WHERE v.product_id = p.id AND p.slug = 'sloane-borrius-modular'
  AND v.label IN ('Armchair', '2 Seater', '3 Seater', '3+2 Set', '3+2+1 Full Set', 'Corner');
INSERT INTO product_variants (id, product_id, label, seats, price_gbp, in_stock, sort_order) VALUES ('cecc8e4d-edfc-46c1-bfe4-a4c4659011f6', '267941ba-0109-4aed-aac6-dbb11158e003', '3 Seat Module', 3, 999, true, 1) ON CONFLICT (id) DO UPDATE SET price_gbp = EXCLUDED.price_gbp, label = EXCLUDED.label, seats = EXCLUDED.seats, in_stock = EXCLUDED.in_stock, sort_order = EXCLUDED.sort_order;
INSERT INTO product_variants (id, product_id, label, seats, price_gbp, in_stock, sort_order) VALUES ('69215cea-e39b-454b-a61a-b3552f7a8a84', '267941ba-0109-4aed-aac6-dbb11158e003', '4 Seat Module', 4, 1299, true, 2) ON CONFLICT (id) DO UPDATE SET price_gbp = EXCLUDED.price_gbp, label = EXCLUDED.label, seats = EXCLUDED.seats, in_stock = EXCLUDED.in_stock, sort_order = EXCLUDED.sort_order;
INSERT INTO product_variants (id, product_id, label, seats, price_gbp, in_stock, sort_order) VALUES ('1146983f-585c-4734-a9f9-8ea30952333c', '267941ba-0109-4aed-aac6-dbb11158e003', '5 Seat Module', 5, 1499, true, 3) ON CONFLICT (id) DO UPDATE SET price_gbp = EXCLUDED.price_gbp, label = EXCLUDED.label, seats = EXCLUDED.seats, in_stock = EXCLUDED.in_stock, sort_order = EXCLUDED.sort_order;
INSERT INTO product_variants (id, product_id, label, seats, price_gbp, in_stock, sort_order) VALUES ('90dd5805-7b7f-4355-a3cb-61339f866382', '267941ba-0109-4aed-aac6-dbb11158e003', '6 Seat Module', 6, 1699, true, 4) ON CONFLICT (id) DO UPDATE SET price_gbp = EXCLUDED.price_gbp, label = EXCLUDED.label, seats = EXCLUDED.seats, in_stock = EXCLUDED.in_stock, sort_order = EXCLUDED.sort_order;

-- 3. Restore every other variant's exact pre-change price_gbp by id
UPDATE product_variants SET price_gbp = 299 WHERE id = '7d914ba4-7787-4e73-815d-a10ae7ffa50b'; -- ashton-sofa | Armchair
UPDATE product_variants SET price_gbp = 390 WHERE id = 'd422a043-ab83-4259-a672-10de9467934f'; -- ashton-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 560 WHERE id = '5b748641-efa6-4b2e-9dd2-88b673b010be'; -- ashton-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 849 WHERE id = 'edd13f2b-033b-4188-a69a-2f646c1ac8af'; -- ashton-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 1249 WHERE id = 'df08bd66-d7f6-464a-91fc-da983d55b13f'; -- ashton-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 949 WHERE id = 'a2b719b8-ca23-4f74-99d3-c29a3e1b15d8'; -- ashton-sofa | Corner
UPDATE product_variants SET price_gbp = 399 WHERE id = '41d48610-384a-411f-b94f-7a9785b39578'; -- atalian-sofa | Armchair
UPDATE product_variants SET price_gbp = 599 WHERE id = '28b1adae-7140-459f-9eac-7927ad240252'; -- atalian-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 799 WHERE id = '2d5fbaed-83fb-44a0-9c75-1127224994c6'; -- atalian-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 1149 WHERE id = '30770bc7-4343-4564-9544-a17c100e613a'; -- atalian-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 1349 WHERE id = '199edcdc-a970-47b2-a46a-87e160aea85c'; -- atalian-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 1249 WHERE id = '2cf2a557-79ab-4d11-ae52-dc0b4902213e'; -- atalian-sofa | Corner
UPDATE product_variants SET price_gbp = 1199 WHERE id = 'cb54c75c-a575-4e74-a674-719ebca0f5dd'; -- bishop-u-shape | Standard U-Shape
UPDATE product_variants SET price_gbp = 1499 WHERE id = '3b53ea45-fea4-4a9a-8785-2babcc7aca25'; -- bishop-u-shape | Large U-Shape
UPDATE product_variants SET price_gbp = 399 WHERE id = '457ea115-4505-4a7e-b791-8daf394dcc4e'; -- dino-sofa | Armchair
UPDATE product_variants SET price_gbp = 579 WHERE id = '65c9a971-23db-4d79-bc13-d3eab42fc163'; -- dino-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 679 WHERE id = '18ffc02c-ecca-4a85-a250-ac31b73e7a67'; -- dino-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 749 WHERE id = 'baad0b83-8d2b-4c25-a2a0-877c3fc0cec0'; -- dino-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 899 WHERE id = 'ce993fb4-ee2c-4130-af15-067d19486509'; -- dino-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 849 WHERE id = '94a70a92-0581-4f7c-a009-bd59f2f1c2ce'; -- dino-sofa | Corner
UPDATE product_variants SET price_gbp = 390 WHERE id = '0c4cecc3-7163-4503-8773-5f6a74d24185'; -- falcon-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 560 WHERE id = 'f7772c48-9c5b-4337-bbb5-1378268b3efa'; -- falcon-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 849 WHERE id = '1bfb9f46-f4e9-4895-ac2f-0ec476c9cbeb'; -- falcon-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 1249 WHERE id = '52acab12-7881-41e0-bed8-c2f13a5e3c01'; -- falcon-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 949 WHERE id = 'a97ef2fd-5c4d-4d39-8a21-a76543b901c1'; -- falcon-sofa | Corner
UPDATE product_variants SET price_gbp = 279 WHERE id = '7cba81d0-68bc-4d77-8348-2b09fea1aea2'; -- harrison-sofa | Armchair
UPDATE product_variants SET price_gbp = 370 WHERE id = '197dbd76-a45c-4934-9612-85fdbbbd149f'; -- harrison-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 530 WHERE id = '84a7a6c4-36a7-4cc9-be81-7dc6484e8fcd'; -- harrison-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 799 WHERE id = 'f14d1dd8-8370-4374-956e-0938e648d4a2'; -- harrison-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 1199 WHERE id = 'f62807a7-7258-436f-b796-74f38c544108'; -- harrison-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 899 WHERE id = 'd8948bf8-d7f6-4722-a0e9-a18dc6d4d6e4'; -- harrison-sofa | Corner
UPDATE product_variants SET price_gbp = 399 WHERE id = 'a77dc63d-fbe5-4d30-a0f3-68f61196b597'; -- lily-sofa | Armchair
UPDATE product_variants SET price_gbp = 579 WHERE id = '730c1321-386f-4c2c-af27-86d253a3cbda'; -- lily-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 679 WHERE id = 'abb3c0a2-1885-4ac9-8763-45313546b4a7'; -- lily-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 749 WHERE id = '8788fd3d-862f-40f9-909e-bb0f784bdb9b'; -- lily-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 899 WHERE id = '9f759c7b-c849-4a06-8326-ec7059567fed'; -- lily-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 849 WHERE id = 'a3eac5ad-73b0-4be9-808f-be51a3200b23'; -- lily-sofa | Corner
UPDATE product_variants SET price_gbp = 390 WHERE id = '6164246e-1f24-4163-b80b-b9e5f1db2734'; -- malibu-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 560 WHERE id = '8f750f39-b8d1-48fb-98c3-bee5782ccb7e'; -- malibu-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 849 WHERE id = '7a3c0b96-da61-4f54-89c0-86510e28d43b'; -- malibu-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 1249 WHERE id = 'df359b73-10e2-4953-b0fd-42a7eeb16dab'; -- malibu-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 949 WHERE id = '94aac719-59bb-4fe0-95e3-9f0a6301615a'; -- malibu-sofa | Corner
UPDATE product_variants SET price_gbp = 450 WHERE id = 'afb7d87f-dd6a-4bf6-9ab1-2643f22e3418'; -- oakland-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 650 WHERE id = '20d57c6b-d128-41c4-af5d-00fcf32dbaf4'; -- oakland-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 999 WHERE id = '68239839-99eb-4426-acaa-a0cb66dcdda9'; -- oakland-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 1399 WHERE id = '89119cae-f2a2-4358-bb86-32708f2b061e'; -- oakland-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 1099 WHERE id = '8c841ead-192a-43d7-b8ba-93c61708db91'; -- oakland-sofa | Corner
UPDATE product_variants SET price_gbp = 499 WHERE id = '04203abb-f8d2-4f85-9f89-91fd772bd6d3'; -- olympia-sofa | Armchair
UPDATE product_variants SET price_gbp = 699 WHERE id = '1c73f73e-f73b-4660-a018-f1d7e8f1176e'; -- olympia-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 799 WHERE id = '7fd00fb9-d993-4e87-a361-461507ac38b3'; -- olympia-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 1099 WHERE id = 'f460d40b-b2a2-4e6b-84ef-ac44d2af7d17'; -- olympia-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 1299 WHERE id = 'b789d076-1948-43dd-9b7a-8618499b3221'; -- olympia-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 1199 WHERE id = '29b0e3c1-7785-4cb4-8920-4d11a7dba44b'; -- olympia-sofa | Corner
UPDATE product_variants SET price_gbp = 299 WHERE id = '3bb6d4f6-e52c-4d56-8e14-bf430ea39b62'; -- verona-sofa | Armchair
UPDATE product_variants SET price_gbp = 390 WHERE id = 'a4c9545c-e8c3-426c-80f7-9b6c9a500c37'; -- verona-sofa | 2 Seater
UPDATE product_variants SET price_gbp = 560 WHERE id = '951aa71d-3527-4fec-b7a1-c18334a2dc86'; -- verona-sofa | 3 Seater
UPDATE product_variants SET price_gbp = 849 WHERE id = 'af7e4b3f-12f8-4ef8-900a-5dad32914c84'; -- verona-sofa | 3+2 Set
UPDATE product_variants SET price_gbp = 1249 WHERE id = '3c9f02b0-ef9e-4a29-8acf-8e9e16e1f485'; -- verona-sofa | 3+2+1 Full Set
UPDATE product_variants SET price_gbp = 949 WHERE id = 'ec6fec55-2f76-4957-96e9-08ae1af29ef0'; -- verona-sofa | Corner

-- 4. Restore every extra's exact pre-change price_gbp by id
UPDATE product_extras SET price_gbp = 349 WHERE id = '7401ba1c-f9b4-4c20-82cc-6dd1701d0ba4'; -- ashton-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 249 WHERE id = 'd5b88e7c-d4d1-47f2-85a0-68e19e95286d'; -- ashton-sofa | Matching Footstool
UPDATE product_extras SET price_gbp = 249 WHERE id = '71e73242-9371-4054-a97d-5c2d749d3fed'; -- atalian-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 199 WHERE id = '1d4051a5-5eeb-4c10-b218-f33074d1c013'; -- atalian-sofa | Footstool
UPDATE product_extras SET price_gbp = 349 WHERE id = 'f19dcc29-63eb-4115-8696-00052bf89025'; -- bishop-u-shape | Coffee Table
UPDATE product_extras SET price_gbp = 249 WHERE id = '086ebc99-a2cf-44b8-a3bb-e602b3c009f2'; -- bishop-u-shape | Matching Footstool
UPDATE product_extras SET price_gbp = 249 WHERE id = 'ae12fefa-8a17-4e6d-82b0-1d0fa6d1f9f5'; -- dino-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 199 WHERE id = '71a5b59d-be5c-419f-b484-c8f3aa4ea6a4'; -- dino-sofa | Footstool
UPDATE product_extras SET price_gbp = 349 WHERE id = '6b46f158-c97e-4aa9-98d6-496d68d86d00'; -- falcon-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 249 WHERE id = '6cc83183-6025-4787-bc71-86d98f907867'; -- falcon-sofa | Matching Footstool
UPDATE product_extras SET price_gbp = 349 WHERE id = '7702e685-79a8-4b09-a226-f1f6c25b9fef'; -- harrison-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 249 WHERE id = '9828effe-f446-4bb8-82b1-175d41f30ce0'; -- harrison-sofa | Matching Footstool
UPDATE product_extras SET price_gbp = 249 WHERE id = 'a74ac427-9614-4791-87b4-974f89d97d4e'; -- lily-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 199 WHERE id = '7250e310-c297-4b95-a099-fb0f05d9d4c4'; -- lily-sofa | Footstool
UPDATE product_extras SET price_gbp = 349 WHERE id = '969cfc2d-bc86-413c-b302-448553eec0a8'; -- malibu-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 249 WHERE id = '68f48eb1-c5d4-466e-ac18-9c30d0f14f2e'; -- malibu-sofa | Matching Footstool
UPDATE product_extras SET price_gbp = 349 WHERE id = '5dac66ef-825e-4de3-a404-8ad6e106855b'; -- oakland-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 249 WHERE id = 'f82e5690-f805-460e-a22c-46aa4db19015'; -- oakland-sofa | Matching Footstool
UPDATE product_extras SET price_gbp = 249 WHERE id = '4c7c1af1-744c-4cd5-bd65-11825efb859d'; -- olympia-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 199 WHERE id = '2d1f9206-5bad-43dc-925a-bde9a7da5ed2'; -- olympia-sofa | Footstool
UPDATE product_extras SET price_gbp = 349 WHERE id = 'b573050f-df63-4815-8c7d-24089c86e3ec'; -- sloane-borrius-modular | Coffee Table
UPDATE product_extras SET price_gbp = 249 WHERE id = '5c3bc332-2015-4674-9bfa-52ac1fc51ee2'; -- sloane-borrius-modular | Matching Footstool
UPDATE product_extras SET price_gbp = 349 WHERE id = '6de7f2ef-7c20-4c84-9364-93acf048adb6'; -- verona-sofa | Coffee Table
UPDATE product_extras SET price_gbp = 249 WHERE id = 'a0eec7bf-5f41-4615-89b1-e76613b9176b'; -- verona-sofa | Matching Footstool
UPDATE product_extras SET price_gbp = 379 WHERE id = 'bd60ec01-3bf2-4bfc-b598-e8ee854e1c1e'; -- verona-sofa | Swivel Chair

COMMIT;
