# Content Guide

All website copy, founder details, services, courses, shop products, pricing, FAQs, photos, and testimonials live under `content/` (`founder.ts`, `services.ts`, `courses.ts`, `shop.ts`, re-exported from `site.ts`). Never add fake or placeholder data; empty arrays and empty strings cause sections or purchase controls to stay hidden automatically.

---

## 1. Enabling Services & Confirming Zumba (`content/services.ts`)
Each item in `serviceItems` has `enabled: true | false`, `priceInr?: number`, `duration: string`, and `schedule: ServiceScheduleSlot[]`.
- Keep `zumba-classes` set to `enabled: false` (`needsClientConfirmation: "zumba-licence"`) until written Zumba licence/authorisation confirmation is received from the client. `"Dance Fitness"` remains enabled cleanly without trademark infringement.
- Disabled items return HTTP `404` and are automatically omitted from navigation, `/services`, `/join`, and `sitemap.xml`.
- Fill `duration`, `priceInr` (number), and `schedule` once timings and fees are confirmed.

---

## 2. Courses & Teacher Training (`content/courses.ts`)
- Each entry in `courseItems` supports `priceInr`, `compareAtInr` (only set when the higher reference price was genuinely charged previously; rendered via `<s>` with derived `Save ₹...` calculation), `durationLabel`, `nextBatchText`, `curriculum`, `buyEnabled`, and `enabled`.
- Omit `curriculum` whenever a curriculum has not yet been provided (do not invent syllabus modules).
- Keep the nutrition module note factual and educational (not medical advice).

---

## 3. Shop Products & Digital Files (`content/shop.ts`)
- Physical products show `"Price on WhatsApp"` until `priceInr` is supplied.
- Direct `"Buy Now"` checkout unlocks only when ALL conditions hold:
  1. `NEXT_PUBLIC_PAYMENTS_ENABLED=1`
  2. `product.buyEnabled = true` and numeric `product.priceInr > 0`
  3. For `kind: "digital"`: `product.digitalStoragePath` is set and uploaded to the private Supabase Storage bucket `digital-products`.
  4. For `kind: "physical"`: `siteContent.shipping.configured = true` (along with flat/free shipping rates and serviceable PIN codes in `content/site.ts`).
- Do **not** add `"Recorded Workshops"` to digital products.

---

## 4. Photos & Gallery (`public/founder/`, `public/photos/`, `public/products/`, `content/shop.ts`)
- The current founder portrait lives at `public/founder/ojaswani-sharma.jpg.jpeg` (`1086 x 1448`). Replace only with a client-supplied photo and update exact dimensions in `content/founder.ts`.
- Place studio/session photos in `public/photos/` and add entries to `siteContent.media.photos` or `siteContent.media.gallery` with exact pixel `width` and `height`.
- Add product and category images into `content/shop.ts` (`shopCategories[].image` and `shopProducts[].images` with exact `src`, `alt`, `width`, `height`). When `image` or `images` is empty, branded typographic tiles with line icons render automatically.
- Royalty-free stock photos (sourced strictly from Unsplash, Pexels, or Pixabay and stored locally under `public/products/`) are temporarily allowed as shop placeholders until Ojaswani supplies real inventory photography. Keep every stock asset documented in `public/products/CREDITS.md`, mark placeholder entries in `content/shop.ts` with `// PLACEHOLDER stock photo, replace with own product photo`, and never use AI-generated imagery or claim stock imagery is own studio inventory.

---

## 5. Collecting Genuine Testimonials (`testimonials[]` & Verified Reviews)
Verified students and paid buyers can submit reviews directly when signed in via product/course/service pages (`public.reviews`), moderated under `/admin` -> `Reviews`. Never invent or paraphrase fake reviews. For external written testimonials in `siteContent.testimonials`:

1. **Ask after 4+ weeks of classes:**
   > "Hi [Name], thank you for practicing with Ojaswani Yoga & Soundhealing. If you would like to share a few genuine lines about your session experience for our website, please reply with your short review and confirm if we may display your first name."
2. **Keep written consent:** Archive a screenshot or export of written permission.
3. **Follow copy rules:** Avoid em/en dashes, emojis, and medical claims (`cures`, `heals`, `treats`, or promises about relieving medical conditions).
4. **Update `content/site.ts`** cleanly under `testimonials`.
