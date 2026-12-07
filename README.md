# NMIET Talegaon — ParentConnect Admission Guidance & Honest Student Review Portal

**Live Demo:** [https://nmiet-parent-connect.vercel.app](https://nmiet-parent-connect.vercel.app)  
**Vertical:** Campus Environment (`Campus & Industries | Build Smarter Ecosystems`)

An interactive **Reddit-inspired, trilingual (English / हिन्दी / मराठी) college guidance platform** built for parents and incoming First-Year (FE) students exploring **PCET's Nutan Maharashtra Institute of Engineering & Technology (NMIET), Talegaon Dabhade, Pune (DTE Code: 6310)**.

---

## 1. Problem Statement

During Maharashtra's MHT-CET / JEE Main CAP admission rounds, parents face scattered, hard-to-verify college information:
- Official fee circulars, FRA category concessions (OPEN, OBC/EBC, OBC Girls 100% waiver, TFWS, SC/ST), hostel mess schedules, and CAP documents are spread across separate PDFs and notices.
- Parents rarely have a single trustworthy place to see **real campus & hostel photos alongside verified official tables** AND read **honest, balanced student reviews** (pros as well as practical realities like Talegaon winter weather, commute options, and mess menu variety).

---

## 2. Solution & Key Features

**NMIET ParentConnect** organizes admission guidance into **9 Reddit-style interactive Artifacts** (`r/NMIET_*`) paired with an **Interactive Revolving Artifact Orbit** hero stage and per-artifact threaded student/parent reviews:

1. **On-Campus Hostel Management (`r/NMIET_HostelAndMess`)**
   - **9 Official `nmiet.edu.in` Photos**: NMVPM Hostel Main Gate, Boys Hostel Building, Girls Hostel Building, Triple-Sharing Room Interiors, Hosteller's Mess Entrance, Girls Hostel Attached Washroom, RO Drinking Water Cooler, and Hostel Corridor.
   - **Official Annual Fee Table**: Old Building (`₹59,000`) / New Building (`₹71,000`) + Mandatory Mess (`₹55,000`) = `₹1,14,000`–`₹1,26,000/yr`.
2. **Nutan College Hostel Mess Menu (`r/NMIET_HostelMessMenu`)**
   - Dedicated interactive **Weekly Mess Schedule** with Day-by-Day tabs (`Mon`–`Sun`) + Full Week grid covering Breakfast, Lunch, Evening Snacks, and Dinner (veg & non-veg options) plus meal photography.
3. **Fee Structure & MahaDBT Scholarships (`r/NMIET_FeesAndEBC`)**
   - FRA-approved category-wise First Year B.Tech fee table (`OPEN`, `OBC/EBC/EWS`, `OBC Girls`, `TFWS/VJNT`, `SC/ST`, `OMS`).
   - **Interactive Annual Fee & Hostel Estimator** calculating total first-year outlay dynamically.
4. **Training & Placement Cell (`r/NMIET_Placements`)**
   - Centralized PCET T&P highlights (up to `₹32 LPA` peak, `₹4.5–₹5.75 LPA` average, recruiters like Amazon, ZF India, TCS, Infosys, Capgemini, KSB Pumps) + visual branch package comparison chart + official placement drive photos.
5. **Academics, Autonomous Curriculum & Sanctioned Intake (`r/NMIET_Academics`)**
   - Autonomous status from AY 2025–26, NAAC `B++` accreditation, SPPU affiliation, DTE choice codes, sanctioned intake (`Comp 240`, `AI&DS 120`, `IT 120`, `CSE-AI 60`, `E&TC 120`, `Mech 120`, `BCA/MCA/MBA 120` each).
6. **MHT-CET & JEE Main Branch Predictor (`r/NMIET_CETandJEE_Cutoff`)**
   - Dual-mode **MHT-CET Percentile & JEE Main Rank → NMIET Branch Eligibility Predictor** using official CAP closing ranks and category filters (`High Chance` / `Borderline` / `Stretch`).
7. **Campus Infrastructure & Transport Policy (`r/NMIET_CampusLife`)**
   - Central Library, Auditorium, Sports Courts, Wi-Fi campus facilities, no-loss no-profit Pune bus policy, and official Transport Committee contacts (`Prof. Shekhar Rahane`, `Mrs. Mrunal Karkanis`).
8. **Campus Map, Institute Bus Desk & PMPML Routes (`r/NMIET_BusAndMap`)**
   - Embedded **Campus Map & Directions Card** for *"Samarth Vidya Sankul, Vishnupuri, Talegaon Dabhade"* with Talegaon Railway Station (~2.5 km) local train guide, PMPML routes (`343`, `305`, `228`), Google Maps deep-link, and bus-bay overview.
9. **CAP Admissions & Parent Helpdesk (`r/NMIET_AdmissionHelpdesk`)**
   - **Interactive 10-item CAP Document Readiness Checklist** (`localStorage` persisted, zero scroll-jump) + verified admission & warden helplines.
10. **Reddit-Style Honest Review & Q&A System + Motion UI + Trilingual Support**
    - Upvote / downvote artifacts, reviews, and nested replies; collapsible comment threads; inline `Reply`; role filters (`Verified Student`, `Parent`, `Alumni`); search & sorting.
    - **Revolving Orbital Motion Graphics**: Interactive 9-node Artifact Orbit hero with Pause/Play toggle + revolving conic-gradient perimeter glow on artifact cards.
    - **Website Language Converter (`EN | हिन्दी | मराठी`)** across UI, hero, official tables, calculators, mess schedule, CET/JEE predictor, CAP checklist, and localized student reviews.
    - **Daylight / Reddit Dark Theme** & **Feed / Grid View** toggles.

---

## 3. Technology Stack

- **Frontend:** React 18, Vite 5, Lucide Icons, Custom CSS Design System (CSS Variables + CSS Orbital & Conic Border Animations)
- **Persistence (Dual Mode):**
  - **Default:** Browser `localStorage` + URL Hash deep-linking (`#artifact=hostel-management`)
  - **Optional Live Cloud Database:** Zero-dependency Supabase REST client (`src/lib/supabaseClient.js` + `supabase/schema.sql`) for shared multi-device reviews and upvotes
- **Standalone Offline Build:** Self-contained single-file `nmiet-parent-guide.html` (generated via `.tmp/build_standalone.py`)

---

## 4. Official Data Sources & Assumptions

- Official fee slabs, hostel specifications, DTE choice codes, transport committee contacts, weekly mess menu, and campus/hostel photos were sourced from **NMIET's official website (`nmiet.edu.in`)**, FRA Maharashtra fee disclosures, and PCET placement records.
- MHT-CET percentile cutoffs in the Branch Predictor are indicative estimates based on recent CAP round trends; parents should verify live round cutoffs on the official CET Cell Maharashtra portal.
- Seeded student/parent reviews model realistic campus Q&A scenarios while supporting live user submissions via `localStorage` or Supabase.

---

## 5. Local Development & Supabase Live Database Setup

### Run Locally (React + Vite)
```bash
npm install
npm run dev
```
*(Or double-click `nmiet-parent-guide.html` for an instant offline preview without Node.js.)*

### Enable Shared Multi-Device Reviews with Supabase (Optional)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the contents of `supabase/schema.sql`, and click **Run**.
3. Go to **Project Settings → API** and copy your **Project URL** and **anon public key**.
4. Create a `.env` file in the project root (copied from `.env.example`):
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
   ```
5. Restart `npm run dev` (or add those two Environment Variables in Vercel/Netlify before deploying).

### Build & Deploy
```bash
npm run build
```
Push a single branch (`main`) to a public GitHub repository (< 10 MB) and deploy `dist/` via **Vercel** or **Netlify** (Build command: `npm run build`, Output directory: `dist`).
