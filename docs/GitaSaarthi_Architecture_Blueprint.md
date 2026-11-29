# GitaSaarthi (గీత సారథి) - System Architecture Blueprint

> **Unified Backend, Distributed Control**: GitaSaarthi connects the **Flutter Mobile App** (Pilgrim client for Android & iOS) and **Three Specialized Admin Portals** (Main Admin, Content Admin, Ads Admin) to a single, secure **PostgreSQL / Supabase** backend hosted on **Vercel**. Privileged service keys remain strictly on the backend; the mobile app and portals communicate via authenticated REST/GraphQL APIs.

---

## 1. High-Level System Architecture Diagram

```mermaid
flowchart TD
    subgraph MobileApp ["📱 GitaSaarthi Mobile App (Flutter)"]
        direction TB
        F_Darshan["🛕 Darshan & Temples"]
        F_Pooja["🪔 Pooja Booking"]
        F_Wisdom["📖 Gita Verses & Audio"]
        F_AdMob["📢 Google AdMob (SDK)"]
        F_PromoAds["🎨 Dynamic Promo Banners"]
    end

    subgraph Portals ["💻 Admin Portals (Next.js on Vercel)"]
        direction TB
        Admin1["👑 Admin 1: Main Admin\n(admin.gitasaarthi.com)\n• Users & Admins\n• Global Config\n• Full Analytics\n• System Audit"]
        Admin2["✍️ Admin 2: Content Admin\n(content.gitasaarthi.com)\n• 700 Shlokas & Audio\n• Temple Guides\n• Pooja Services\n• Spiritual Articles"]
        Admin3["📊 Admin 3: Ads Admin\n(ads.gitasaarthi.com)\n• Banner Uploads\n• Placement Rules\n• Sponsored Temples\n• Campaign Dates & Metrics"]
    end

    subgraph BackendGateway ["🛡️ Backend APIs & Security Layer (Next.js Serverless)"]
        direction TB
        API_Auth["/api/auth/admin-login\n(RBAC Token Validation)"]
        API_Content["/api/content/*\n(Temples, Poojas, Verses)"]
        API_Ads["/api/ads\n(Public Active Ads & CTR Tracking)"]
        API_Management["/api/admin/*\n(Users, RBAC, System Audits)"]
    end

    subgraph DatabaseLayer ["🗄️ Shared Database & Storage (Supabase / PostgreSQL)"]
        direction TB
        DB_Users[("users & admin_users")]
        DB_Scripture[("chapters, verses, translations")]
        DB_Pilgrim[("temples, pooja_services")]
        DB_Ads[("promotional_ads & ad_clicks")]
        Storage_Media[("Storage: Audio, Banners, Photos")]
    end

    %% Connections
    MobileApp -->|Public REST: Fetch Content & Ads| API_Content
    MobileApp -->|Public REST: Fetch Dynamic Banners| API_Ads
    MobileApp <-->|Ad Serving & Revenue| F_AdMob

    Portals -->|Protected Admin Operations| BackendGateway

    BackendGateway -->|RLS & Service Role Query| DatabaseLayer
```

---

## 2. Technology Stack & Component Mapping

| Component | Technology | Hosting / Infrastructure | Role & Purpose |
| :--- | :--- | :--- | :--- |
| **Mobile Application** | **Flutter (Dart)** | Google Play Store & Apple App Store | Offline-first mobile app for pilgrims: Daily Shlokas, Darshan, Pooja bookings, Voice Assistant, AdMob & Promo Banners |
| **Admin Portals (1, 2, 3)** | **Next.js 15 + React + TailwindCSS** | **Vercel** (Custom Domains or Subpaths) | Role-Based Web Dashboards for Main Admin, Content Admin, and Ads Admin |
| **Backend & API** | **Next.js Serverless Routes** | **Vercel Serverless Functions** | REST APIs, RBAC verification, Ad impression tracking, rate limiting |
| **Database** | **PostgreSQL (Supabase)** | **AWS / Supabase Cloud** | Relational data, RLS security policies, full text & vector embeddings |
| **File Storage** | **Supabase Storage** | **Supabase CDN** | High-resolution temple photos, audio shlokas, promotional ad banners |
| **Mobile Ads Engine** | **Google AdMob SDK** | Google Ad Network | Standard mobile banner ads, interstitial break ads, rewarded pooja tokens |
| **Promotional Ad Engine** | **GitaSaarthi Custom Ad Server** | Next.js `/api/ads` + Supabase | Instant dynamic promotional banners for sponsored temples, poojas, and spiritual services (no app update needed) |

---

## 3. The Three Admin Portals & Role-Based Access Control (RBAC)

```mermaid
classDiagram
    class AdminUser {
        +UUID id
        +String email
        +String role
        +String name
        +Boolean is_active
        +hasPermission(action)
    }

    class MainAdmin {
        <<Role: super_admin>>
        +manageAllUsers()
        +manageAdmins()
        +viewFinancialReports()
        +configureAppSettings()
        +overrideAnyContent()
        +overrideAnyAd()
    }

    class ContentAdmin {
        <<Role: content_admin>>
        +manageShlokasAndAudio()
        +manageTemplesAndDarshan()
        +managePoojaServices()
        +publishSpiritualArticles()
        +uploadSacredMedia()
    }

    class AdsAdmin {
        <<Role: ads_admin>>
        +uploadBannerCreative()
        +configureAdPlacements()
        +scheduleCampaignDates()
        +manageSponsoredListings()
        +viewCTRAndImpressions()
    }

    AdminUser <|-- MainAdmin
    AdminUser <|-- ContentAdmin
    AdminUser <|-- AdsAdmin
```

### Access Matrix

| Feature / Domain | Main Admin (`super_admin`) | Content Admin (`content_admin`) | Ads Admin (`ads_admin`) |
| :--- | :---: | :---: | :---: |
| **User & Admin Management** | ✅ Full Access | ❌ Forbidden | ❌ Forbidden |
| **Global App Settings & Secrets** | ✅ Full Access | ❌ Forbidden | ❌ Forbidden |
| **Gita Verses, Audio, Meanings** | ✅ Full Access | ✅ Full Access | ❌ Forbidden |
| **Temples & Darshan Schedules** | ✅ Full Access | ✅ Full Access | ❌ Forbidden |
| **Pooja Listings & Details** | ✅ Full Access | ✅ Full Access | ❌ Forbidden |
| **Promotional Banners & Creatives** | ✅ Full Access | ❌ Forbidden | ✅ Full Access |
| **Ad Placements & Scheduling** | ✅ Full Access | ❌ Forbidden | ✅ Full Access |
| **Sponsored Listings (Pooja/Temple)**| ✅ Full Access | ❌ Read Only | ✅ Full Access |
| **Ad Revenue & Impression Analytics**| ✅ Full Access | ❌ Forbidden | ✅ Full Access |

---

## 4. Advertising System: Hybrid Dual-Engine Architecture

GitaSaarthi uses a **Dual-Engine Advertising Strategy**:

```mermaid
flowchart LR
    subgraph EngineA ["Engine A: Google AdMob"]
        AdMob_SDK["Google Mobile Ads SDK\n(Client-side)"]
        AdMob_Network["Google AdMob Network\n(Programmatic Bidding)"]
        AdMob_Format["• Banner (Bottom of Screen)\n• Interstitial (Between Chapters)\n• Rewarded (Unlock Sacred Commentary)"]
        AdMob_SDK <--> AdMob_Network
        AdMob_Network --> AdMob_Format
    end

    subgraph EngineB ["Engine B: GitaSaarthi Promo Server"]
        Ads_Portal["Ads Admin Portal\n(Uploads Banners & Links)"]
        Backend_API["/api/ads?placement=home_top\n(Filters Active by Date & Priority)"]
        Flutter_Widget["PromotionalBannerWidget\n(Renders with Instant Click Action)"]
        Ads_Portal --> Backend_API
        Backend_API --> Flutter_Widget
    end

    EngineA -.->|Displays third-party ads| UserScreen["📱 Pilgrim User Screen"]
    EngineB -.->|Displays sponsored pooja/temple| UserScreen
```

### How Custom Promotional Ads Work Without App Updates
1. The **Ads Admin** uploads a 1200x400 banner: *"Book Tirupati Special Darshan Pooja for Vaikunta Ekadashi"*.
2. The Ads Admin sets:
   - **Placement**: `home_top` or `pooja_banner`
   - **Target Screen**: `screen:pooja_details` with parameter `pooja_id=tirupati_special`
   - **Start Date**: `2026-12-01`
   - **End Date**: `2026-12-15`
3. When the Flutter app opens, it calls `GET /api/ads?placement=home_top`.
4. The backend checks `is_active = true` AND `NOW() BETWEEN start_date AND end_date`.
5. The Flutter app displays the banner instantly. When the pilgrim taps, it records an impression/click in `promotional_ads` and navigates directly to the booking screen.

---

## 5. Security & Secret Management

> **Zero Secret Leaks in Mobile Builds**:
> 1. The Flutter client only receives the `SUPABASE_ANON_KEY` for public read operations (protected by PostgreSQL Row Level Security).
> 2. The `SUPABASE_SERVICE_ROLE_KEY` is kept **strictly in Vercel Environment Variables** on the Next.js server.
> 3. All administrative operations (creating admins, publishing ads, altering temple data) require a signed admin session token verified by the Next.js server API before performing database writes.
