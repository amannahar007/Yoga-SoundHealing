# Content Guide

All website copy, offerings, pricing, FAQs, photos, and testimonials live in `content/site.ts`. Never add fake or placeholder data; empty arrays and empty strings cause sections to stay hidden automatically.

---

## 1. Enabling or Disabling a Class (`classes[]`)
Each item in `siteContent.classes` has `enabled: true | false`.
- Keep `zumba` set to `enabled: false` until the client confirms Zumba licence/authorisation.
- When `enabled` is `false`, the class is omitted from Home, `/classes`, `/classes/[id]`, `/join`, and `sitemap.xml`.
- Fill `duration`, `priceInr`, and `schedule` once confirmed:
```ts
{
  id: "yoga-women",
  enabled: true,
  title: "Yoga for Women",
  audience: "Women",
  category: "Yoga",
  modes: ["Online", "Offline"],
  summary: "Yoga sessions for women focused on fitness, relaxation, and wellness.",
  duration: "60 minutes",
  priceInr: "INR 2,000 / month",
  schedule: [
    { days: "Monday to Friday", time: "07:00 AM to 08:00 AM", mode: "Offline" },
  ],
}
```

---

## 2. Packages & Pricing (`packages[]` and `offers`)
- Leave `packages: []` until fees are finalised (the site displays `"Fees shared on WhatsApp"` cleanly).
- Add packages like this:
```ts
packages: [
  {
    id: "monthly-yoga",
    title: "Monthly Group Yoga",
    description: "Access to regular weekday group sessions.",
    priceInr: "INR 2,500",
    validity: "1 month",
    classIds: ["yoga-women", "yoga-men"],
    paymentUrl: "", // Optional Razorpay or UPI link; button only appears if non-empty
  },
],
offers: {
  freeTrialEnabled: false, // Set to true only if client explicitly offers a free trial
  freeTrialLabel: "", // Example: "Book a complimentary trial class"
},
```

---

## 3. Photos & Gallery (`media.photos` and `media.gallery`)
- Place real, client-approved photos inside `public/photos/` with explicit pixel `width` and `height`.
- Add entries to `media.photos` (`section`: `"home"`, `"about"`, `"classes"`, `"instructor"`) or `media.gallery` (`section: "gallery"`).
- Never use stock photos or AI-generated imagery.

---

## 4. FAQs (`faq[]`)
- Items with `requiresClientFacts: false` appear immediately when added.
- Items with `requiresClientFacts: true` should only be added after the client confirms the exact facts (fees, cancellation terms, missed class policy, studio address).
- Avoid em dashes, en dashes, emojis, and medical claims (`cures`, `heals`, `treats`).

---

## 5. Collecting Genuine Testimonials (`testimonials[]`)
**Never invent or paraphrase fake reviews.** Follow these steps to add real student reviews:

1. **Ask after 4+ weeks of classes:** Send a short message on WhatsApp:
   > "Hi [Name], thank you for practicing with Ojaswani Yoga & Soundhealing. If you would like to share a few genuine lines about your class experience for our website, please reply with your short review and confirm if we may show your first name."
2. **Keep written consent:** Save a screenshot or archived export of the student's message confirming permission to publish their review and name (or initials).
3. **Verify copy rules:** Keep the student's genuine wording, do not add medical treatment claims (remove or ask them to clarify claims of curing illness), and avoid em/en dashes.
4. **Add to `content/site.ts`:**
```ts
testimonials: [
  {
    name: "Priya M.",
    text: "The evening sessions help me unwind after work and keep my routine consistent.",
    classId: "yoga-women",
    date: "2026-12",
  },
],
```
