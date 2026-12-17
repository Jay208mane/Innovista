# Innovista Automation — Futuristic Industrial Automation Website

A React + TypeScript + Vite + Tailwind CSS website built for **Innovista Automation** (MIDC Shiroli, Kolhapur, Maharashtra — Established 2008), paired with a Firebase-powered **Admin Dashboard** and a custom **Node.js/Express + Cloudinary** image upload server.

## Key Features

- **Real Machinery Hero**: Uses responsive, optimized WebP photography from Innovista Automation's official project gallery.
- **Dual Engineered Themes (Dark & Light)**: Purpose-built palettes via CSS custom properties (`ThemeContext.tsx`), transitioning smoothly between deep navy/charcoal/electric cyan and silver/white/industrial blue.
- **Mega-Menu & Full Route Architecture**:
  - `/` — Home (Hero, Animated Stats, 6 Product Categories, Why Choose Innovista, Industries, GSAP Horizontal Engineering Process, Featured Projects, About & Mission/Vision, CTA, Footer)
  - `/about` — Corporate Heritage, facility photos, office locations, working hours, MIDC Units & Vision/Mission
  - `/products` & `/products/:categorySlug` — All 6 core verticals and 25+ sub-systems with specs & hash anchors
  - `/industries` — Automotive, Food Processing, Pharmaceuticals, Foundry, Chemicals, General Manufacturing
  - `/projects` — Filterable deployments with technical spec modals
  - `/gallery` — Filterable visual showcase with lightbox
  - `/contact` — RFQ & General Enquiry forms that submit validated records to Firestore
  - `/admin` — Admin sign-in and a protected `/admin/dashboard` workspace
- **Firebase integration (`src/lib/firebase/`)**:
  - Authentication and Firestore use the Firebase web app settings in `.env.local` (see `.env.example`).
  - Catalog collections are read live, with the existing static catalog retained as a fallback when Firestore is empty or unavailable.
  - Public contact and quote forms write validated records to `contactEnquiries` and `quoteRequests`; failed writes are reported and are never replaced with mock submissions.
  - **Custom Image Storage (`storageService.ts`):** Instead of requiring a paid Firebase Storage plan or Cloud Functions, image uploads are routed through a lightweight Express backend to **Cloudinary**, which returns public HTTPS URLs stored directly in Firestore (`imageUrl`, `image`, `imageUrls`).

## Project Structure

```text
innovista-automation/
├── server/                     # Express backend for signed Cloudinary uploads
│   ├── server.js
│   ├── .env                    # Cloudinary credentials (ignored by Git)
│   └── package.json
├── src/
│   ├── admin/                  # Admin dashboard & management pages
│   └── lib/firebase/           # Firestore, Auth, and custom storageService.ts
├── firestore.rules             # Firestore security rules
├── .env.local                  # Frontend environment variables (ignored by Git)
├── .gitignore
└── package.json