# fix/trust-pass — audit notes

Generated while working on branch `fix/trust-pass` (from `main` d9e3d14).
Nothing in the live Supabase database was changed. See `supabase-review.sql`.

## 1. Every "2-man / two-man" and "room of choice" claim found (original text, before this branch)

| File | Original text |
|---|---|
| app/delivery/page.tsx:20 | "Every sofa ordered from The Sofa Hub includes complimentary 2-man mainland UK delivery." |
| app/delivery/page.tsx:42 | Heading: "Room of Choice Placement & Access Preparation" |
| app/delivery/page.tsx:46 | "Our professional 2-man delivery team will carefully carry your new sofa straight into your ground floor room of choice, provided there is clear and safe access." |
| app/privacy/page.tsx:52 | "…shared strictly with our verified delivery teams to facilitate physical room-of-choice placement." |
| app/returns/page.tsx:23 | "Our 2-man delivery drivers will unpack and position the sofa so you can inspect…" |
| components/CollectionPage.tsx:146 | Heading: "Free 2-Man UK Delivery" (every /shop/* page) |
| components/CollectionPage.tsx:149 | "Every {category} order includes complimentary 2-man room of choice delivery across mainland UK. Our team brings your new suite straight into your ground-floor living area…" |
| components/product/ProductCraftsmanship.tsx:29 | Heading: "Doorway Clearance & Room of Choice Delivery" (every product page) |
| components/product/ProductCraftsmanship.tsx:32 | "Delivered by our dedicated 2-man mainland UK delivery team directly into your ground-floor room of choice. All sofa feet are detachable…" |
| components/product/ServerProductDescription.tsx:54 | "Every order includes free 2-man room-of-choice mainland UK delivery. Our logistics team brings the sofa straight into your ground-floor living area. All feet are detachable…" |
| lib/guides.ts:180 (guide: how-to-measure-for-sofa-delivery-uk, FAQ) | "…If access is impossible, our 2-man team can advise on modular alternatives." |

No "2-man"/"room of choice" text exists in the live Supabase product rows. Internal SEO notes in `data/` were not changed (not published).
All placement wording now reads: "Our drivers bring your sofa into your chosen ground-floor room." (`DELIVERY_PLACEMENT` in lib/site.ts).

## 2. Models affected by removed "leather" / "tech leather" claims — please confirm each material

| Model | Where leather was claimed |
|---|---|
| Oakland Sofa | Live DB tagline "Premium tech leather. Effortlessly cool."; live DB description "upholstered in premium brown tech leather with a wipe-clean finish… solid hardwood frame and deep foam cushioning"; live DB fabric rows "Tech Leather"; live DB colour "Brown (Tech Leather)"; local catalog tagline "Classic studded leather look", description "leather-look finishes", fabrics "Leather" + "Tech Leather"; 16 image alt texts "in tan leather" / "in black leather" (lib/productMedia.ts) |
| Ashton, Atalian, Bishop U-Shape, Dino, Falcon, Harrison, Lily, Malibu, Olympia, Sloane Borrius, Verona | Shared fabric default "Leather" (with "Plush Velvet", "Chenille") in live DB product_fabrics and local catalog / sync scripts |
| All models (site-wide) | Homepage "Every sofa comes in Plush Velvet, Chenille or Leather"; /shop/chesterfield-sofas meta "in fabric and leather"; /shop/colour/black-sofas meta "in fabric and leather"; /shop/colour/brown-sofas meta "tan leather sofas"; unused `fabricInfo` labels "Leather" / "Tech Leather" |
| Atalian, Verona, generic product pages (Oakland, Malibu, Bishop, Falcon, Borrius) | Care guide "Wipe leather with a soft dry cloth" |

Other material mentions also removed (please confirm before re-adding them to the `materials` field): Dino "Ribbed corduroy" / "soft corduroy texture" / guide "textured cord fabric"; Falcon local "soft velvet"; Atalian guide "in velvet and chenille"; Bishop image alt "emerald green corduroy"; Falcon image alt "grey velvet".

## 3. Sets priced higher than buying their parts separately (prices NOT changed)

Live Supabase prices (same as local fallback catalog for these models):

| Model | Set | Set price | Parts | Parts total | Difference |
|---|---|---|---|---|---|
| Ashton Sofa | 3+2+1 Full Set | £1,249 | 3+2 Set £849 + Armchair £299 | £1,148 | set is £101 more |
| Verona Sofa | 3+2+1 Full Set | £1,249 | 3+2 Set £849 + Armchair £299 | £1,148 | set is £101 more |
| Harrison Sofa | 3+2+1 Full Set | £1,199 | 3+2 Set £799 + Armchair £279 | £1,078 | set is £121 more |
| Harrison Sofa | 3+2+1 Full Set | £1,199 | 3 Seater £530 + 2 Seater £370 + Armchair £279 | £1,179 | set is £20 more |

Equal, not higher: Ashton & Verona Full Set £1,249 = 3 Seater £560 + 2 Seater £390 + Armchair £299.
All 3+2 Sets are cheaper than 3 Seater + 2 Seater for every model. Atalian, Dino, Lily, Olympia sets are all cheaper than their parts.
Cannot be checked (no armchair sold on its own): Falcon, Malibu, Oakland Full Sets (live: Full Set − 3+2 Set = £400 each).
Also note: the homepage hero carousel has hard-coded prices (components/home/HeroShowcase.tsx) — it shows Falcon 3+2 Set at £1,049, but live Supabase has Falcon 3+2 Set at £849 (local fallback catalog has £1,049). Not changed.

## 4. TODOs / open items
- Returns page: "The collection charge is [TODO: amount]" — visible on /returns until you confirm the amount.
- Returns page copy is a DRAFT pending solicitor review.
- Fill dimensions in `lib/productSpecs.ts` (template: `dimensions-template.csv`).
- Fill confirmed materials / construction in `lib/productSpecs.ts` (all empty, so hidden).
- Set `isBestSeller: true` in `lib/productSpecs.ts` for real best sellers (all false → homepage shows "Featured sofas", no badges).
- Set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel (Preview/Production) to enable GA4 after consent.
- Review and run `supabase-review.sql` (not run).
