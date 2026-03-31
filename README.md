# eCAP Portal – Nuxt2 → Nuxt3 Migration & Modernization

**Author:** Shivam Gupta  
**Organization:** August Mack Environmental  
**Last Updated:** December 2025  
**Status:** Complete and Current

---

## Executive Summary

This document comprehensively details the migration of the eCAP (Environmental Compliance and Projects) Portal from Nuxt2 to Nuxt3. The modernization effort addresses critical technical debt, security vulnerabilities, and positions the platform for future enhancements over the next 5–7 years.

**Key Outcomes:**

- ✓ Migrated from deprecated Vue2/Nuxt2 to modern Vue3/Nuxt3
- ✓ Replaced Buefy with Oruga UI while maintaining visual consistency
- ✓ Modernized state management from Vuex to Pinia
- ✓ Implemented file-based Nitro server routes
- ✓ Fixed critical "two user worlds" bug
- ✓ Resolved FileMaker Data API connectivity issues

---

## Table of Contents

1. [Project Overview & Business Context](#1-project-overview--business-context)
2. [Technical Architecture](#2-technical-architecture)
3. [Development Lifecycle](#3-development-lifecycle)
4. [Migration Details by Module](#4-migration-details-by-module)
5. [Technical Challenges & Solutions](#5-technical-challenges--solutions)
6. [FileMaker Integration Deep Dive](#6-filemaker-integration-deep-dive)
7. [Security & Nitro Routes](#7-security-and-why-nuxt-3-uses-nitro-routes)
8. [Deployment Guide](#8-deployment-guide)
9. [Future Roadmap](#9-future-roadmap)
10. [Appendices](#10-appendices)
11. [Difference Between npm and PM2](#11-difference-between-npm-and-pm2)
12. [Git Branching Workflow](#12-git-branching-workflow-for-ecap-portal-development)
13. [Hosting on Windows Server Using PM2](#13-hosting-the-nuxt-3-ecap-portal-on-windows-server-using-pm2)
14. [Data-Leak Flash Before Login](#14-data-leak-flash-before-login-root-cause--fix)
15. [End-to-End Explanation](#15-end-to-end-explanation-quick--detailed)

---

## 1. Project Overview & Business Context

### 1.1 What is the eCAP Portal?

The eCAP Portal serves as August Mack Environmental's centralized web platform for managing environmental compliance workflows. It provides a unified interface for various stakeholders within the organization and with clients.

**Primary Users:**
- Project Managers and Account Managers
- Technical compliance staff
- External clients and facility contacts
- Document management and reporting teams

**Core Functionality:**
- Facility information and contact management
- Compliance task tracking with due dates and statuses
- Document library and report module management
- Project calendar and timeline visualization
- Integration with enterprise systems (Deltek Vantagepoint, FileMaker)

### 1.2 Business Drivers for Migration

**Risk Mitigation:**
- Vue2 and Nuxt2 entered maintenance-only mode in 2023
- Security patch frequency declining across ecosystem
- Increasing difficulty recruiting developers familiar with legacy stack
- Growing technical debt impacting feature velocity

**Strategic Goals:**
- Establish stable foundation for 5–7 year operational horizon
- Enable planned features: AI summaries, rich dashboards, enhanced notifications
- Improve developer onboarding and productivity
- Reduce maintenance overhead and incident frequency

### 1.3 Technology Stack Comparison

| Component | Nuxt2 (Legacy) | Nuxt3 (Modernized) |
|-----------|----------------|-------------------|
| **Framework** | Nuxt 2.x | Nuxt 3.x (v4.1+) |
| **Vue Version** | Vue 2 (Options API) | Vue 3 (Composition API) |
| **UI Library** | Buefy | Oruga + Bulma + PrimeVue |
| **State Management** | Vuex | Pinia |
| **Build Tool** | Webpack | Vite |
| **Server Engine** | Custom Express | Nitro (file-based routes) |
| **Node Version** | 14.x | 20.x |
| **TypeScript** | Limited | Full support |

### 1.4 Project Scope

**In Scope (Completed)**
- Complete UI migration with visual parity
- Server-side API restructuring to Nitro routes
- State management modernization
- Authentication and session handling
- All core modules: Dashboard, Facilities, Tasks, Documents, Report Modules
- File upload integration (Uppy)
- Development and deployment tooling

**Out of Scope (Future Phases)**
- Deep Deltek Vantagepoint API integration
- Real-time notification system
- Client-facing analytics dashboards
- Mobile-optimized responsive redesign
- Automated testing infrastructure

---

## 2. Technical Architecture

### 2.1 High-Level System Architecture

```
┌────────────────────────────────────────────────────────────┐
│ User Browser (eCAP Portal Interface)                        │
└──────────────────┬─────────────────────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────────────────────┐
│ Nuxt3 Frontend Layer                                        │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐         │
│ │ Vue 3        │ │ Oruga UI     │ │ Pinia Store  │         │
│ └──────────────┘ └──────────────┘ └──────────────┘         │
└──────────────────┬─────────────────────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────────────────────┐
│ Nitro Server API Layer (File-based Routes)                  │
│ ┌────────────┐ ┌────────────┐ ┌────────────┐               │
│ │ /api/tasks │ │ /api/docs  │ │ /api/auth  │               │
│ └────────────┘ └────────────┘ └────────────┘               │
└────────┬──────────────────┬──────────────────┬─────────────┘
        │                  │                  │               
        ▼                  ▼                  ▼               
┌──────────────┐   ┌──────────────┐   ┌──────────────┐        
│ FileMaker    │   │ Deltek       │   │ Session      │        
│ Data API     │   │ Vantagepoint │   │ Management   │        
└──────────────┘   └──────────────┘   └──────────────┘
```

### 2.2 Repository Structure

```
nuxt3/
├── .env.local                 # Environment variables (not in Git)
├── nuxt.config.ts             # Nuxt configuration
├── package.json               # Dependencies and scripts
│
├── pages/                     # Route-based pages
│   ├── index.vue              # Dashboard
│   ├── facilities/
│   ├── tasks/
│   └── documents/
│
├── components/                # Reusable UI components
│   ├── layout/
│   ├── facilities/
│   └── tasks/
│
├── server/
│   ├── api/                   # Nitro API routes
│   │   ├── tasks.post.ts
│   │   └── documents.post.ts
│   └── utils/                 # Server utilities
│       └── filemaker.ts
│
├── stores/                    # Pinia stores
│   ├── app.ts
│   └── user.ts
│
└── assets/
    └── scss/                  # Global styles
```

### 2.3 Legacy Architecture (Nuxt2)

**Structural issues:** Single monolithic `server/api/index.js`, manual URL parsing & dispatch, tight coupling between UI and server logic, implicit Vuex mutations across components, and slow Webpack builds.

**Development Port Configuration:** Nuxt2 Dev: `3333`; Early Nuxt3 Dev: `3000/3001`; API Proxy used during transition.

### 2.4 Modern Architecture (Nuxt3)

- **Frontend:** Page routing in `/pages`, reusable components in `/components`, global layouts in `/layouts`, composables for shared logic.
- **Server:** File-based routes (`server/api/[endpoint].[method].ts`), centralized utils (`server/utils/filemaker.ts`, `server/utils/session.ts`), auth middleware, runtime config.
- **State Flow:** User Action → Vue Component → Composable/Pinia → Nitro API → External System → Response → Pinia → UI.

### 2.5 Repository Additions

- `pages/auth/login.vue`
- `middleware/auth.ts`, `middleware/limited-view.ts`
- `server/api/facilities.get.ts`
- `assets/images/` (branding, icons)

---

## 3. Development Lifecycle

### 3.1 Development Mode

**Command:** `npm run dev`

**Behavior:**
- Starts Vite development server with hot module replacement (HMR)
- Source maps enabled for debugging
- Automatic page reloads on file changes
- Default URL: `http://localhost:3000`

### 3.2 Production Build

**Command:** `npm run build`

**Process:**
1. TypeScript compilation and validation
2. Vue component compilation
3. CSS/SCSS processing and optimization
4. Asset bundling and minification
5. Nitro server bundle creation
6. Generation of `.output` directory

### 3.3 Preview Mode

**Command:** `npm run preview`

**Purpose:**
- Test production build locally before deployment
- Verify Nitro server behavior
- Validate environment variable integration
- Performance testing with production optimizations

### 3.4 SPA vs SSR Configuration

**Current Mode:** SPA (client-side); Nitro still handles server APIs.

**Rationale:** Authenticated portal (no SEO), simpler deployments, strong client-side performance.

**Future:** Hybrid rendering per-route if public pages are added.

```javascript
// nuxt.config.ts
export default defineNuxtConfig({
  ssr: false
})
```

### 3.5 Environment Management

- **Local (development):** `NODE_ENV=development`; FileMaker dev DB; Port 3000.
- **Staging/QA (planned):** `NODE_ENV=staging`; isolated FileMaker test DB.
- **Production:** `NODE_ENV=production`; FileMaker prod DB behind IIS; Windows service deployment.

---

## 4. Migration Details by Module

### 4.1 Dashboard Module

**Before (Nuxt2):**
- Buefy card components (`b-card`)
- Direct Vuex store access
- Page-level `asyncData` for data loading
- Responsive issues on tablet viewports

**After (Nuxt3):**
- Oruga/Bulma card styling with custom CSS
- Pinia store access via composables
- `onMounted` lifecycle with async data fetching
- Improved responsive breakpoints

**Visual Parity Achieved:**
- Card spacing and shadows match exactly
- Icon alignment and sizing preserved
- Typography consistency maintained
- Mobile hamburger menu behavior identical

### 4.2 Facilities Master-Detail View

The facilities module maintains a two-column layout with a master list on the left and detail view on the right.

| Nuxt2 Component | Nuxt3 Component | Notes |
|-----------------|-----------------|-------|
| `<b-tabs>` | `<o-tabs>` | Custom CSS for exact match |
| `<b-tab-item>` | `<o-tab-item>` | Icon support verified |
| `<b-table>` | PrimeVue DataTable | Better performance |

### 4.3 Tasks Module

**Data Flow:**
1. User enters filter criteria in UI
2. Component emits change to composable
3. Composable calls `/api/tasks` with filters
4. Nitro route queries FileMaker/VP
5. Results stored in Pinia tasks store
6. Reactive update to table component

**Bug Fix:** Corporation ID Missing  
**Issue:** Tasks API called without `corporationID` parameter  
**Solution:** Centralized user state in Pinia, loaded in auth middleware

### 4.4 Documents Module

- Sortable columns with persistent sort state
- "Show Archived" toggle & report type filter
- Pagination with configurable page sizes
- FileMaker container download via pre-signed URLs; progress indicators for large files

### 4.5 Report Modules

- Multi-step forms with validation & draft saving to FileMaker
- Conditional field visibility by report type
- Rich text editor integration
- Fix: await user state load before rendering to prevent "user null"

### 4.6 File Uploads (Uppy)

**Flow:** Browser Uppy → `/api/upload` → FileMaker container field.

```javascript
// server/api/upload.post.ts (Nuxt3)
export default defineEventHandler(async (event) => {
  const formData = await readMultipartFormData(event)
  const file = formData?.find(f => f.name === 'file')
  if (!file) throw createError({ statusCode: 400 })
  // Upload to FileMaker container ...
  return { success: true }
})
```

---

## 5. Technical Challenges & Solutions

### 5.1 "Two User Worlds" Bug

**Symptom:**
- Tasks page showed correct data
- Documents page showed "No corporation selected"
- Report Modules failed with "user is null"

**Root Cause:**
Two independent user states existed: legacy Vuex store and new Pinia store, with inconsistent initialization timing.

**Solution Implementation:**

**Step 1: Centralize in Pinia**

```javascript
// stores/app.ts
export const useAppStore = defineStore('app', {
  state: () => ({
    user: null as User | null,
    corporation: null as Corporation | null,
  }),
  
  actions: {
    async initializeUser() {
      const { data } = await $fetch('/api/auth/session')
      this.user = data.user
      this.corporation = data.corporation
    }
  }
})
```

**Step 2: Global Middleware**

```javascript
// middleware/auth.global.ts
export default defineNuxtRouteMiddleware(async (to) => {
  const appStore = useAppStore()
  
  if (!appStore.user) {
    await appStore.initializeUser()
  }
  
  if (!appStore.user && to.path !== '/auth/login') {
    return navigateTo('/auth/login')
  }
})
```

### 5.1.1 Main Nuxt3 User / corporationID Issue

**Core Root Cause:**

Nuxt3 was using **two different "user systems" at the same time** – the legacy Nuxt2 store and the new Pinia store – and they were never synced.

Because of that, Nuxt3 pages believed the user was **not logged in**, even though the middleware said the user *was* logged in. This caused `corporationID` to be missing from API calls, which made endpoints like `/corporation` return empty data and the UI appear blank.

**Two Completely Separate User Sources**

| Feature | Legacy (Nuxt2 Style) | New (Nuxt3 / Pinia) |
|---------|---------------------|---------------------|
| Where user was stored? | `nuxtApp.$store.state.user` or `useState('user')` | `Pinia → appStore.user` |
| Who used it? | `protected.ts` middleware | Nuxt3 pages / components |
| Problem | Middleware saw a user | Pages saw `user = null` |

**Result:**
- `protected.ts` believed the user was logged in.
- Pages like Report Modules saw `user: null`, `corporationID: undefined`.
- API calls effectively became `body: { corporationID: undefined }`.
- Backend correctly logged "missing corporationID" and returned empty arrays → blank UI.

**corporationID Never Reached Nuxt3 APIs**

Because `appStore.user` was `null`, code like:

```javascript
body: { corporationID: user.value?.corporationID }
```

effectively became:

```javascript
body: {}
```

The backend responded with no purchased modules and no available modules. Nuxt3 looked broken, but in reality it never received a valid `corporationID`.

**The Fix: Make Pinia the Single Source of Truth**

1. **Use Pinia everywhere Nuxt3 cares about user state.**  
   Pages now read user data via:
   ```javascript
   const appStore = useAppStore()
   const { user } = storeToRefs(appStore)
   ```

2. **Sync Legacy User → Pinia in Middleware.**  
   Inside the global auth middleware, we copy any existing legacy user into Pinia so Nuxt3 pages always see a valid user:
   ```javascript
   // middleware/auth.global.ts (conceptual pattern)
   const appStore = useAppStore()
   const nuxtApp = useNuxtApp()
   
   const legacyUser =
     nuxtApp.$store?.state?.user ??
     useState('user').value ??
     null
   
   if (legacyUser && !appStore.user) {
     appStore.setUser(legacyUser)
   }
   ```

3. **Only load data after `corporationID` exists.**  
   Pages like Report Modules now watch for a valid corporation:
   ```javascript
   watch(
     () => user.value?.corporationID,
     (corpId) => {
       if (!corpId || modulesLoaded.value) return
       modulesLoaded.value = true
       loadModules(corpId)
     },
     { immediate: true }
   )
   ```

**Login-to-Data Flow Diagram**

```
User Login
     │
     ▼
+--------------------------+
| Legacy User (Nuxt2)      |
+--------------------------+
     │
     ▼
+--------------------------+
| Middleware (protected)   |
| Sync legacy → Pinia      |
+--------------------------+
     │
     ▼
+--------------------------+
| Pinia Store user = VALID |
+--------------------------+
     │
     ▼
+------------------------------+
| Nuxt3 Page Reads Pinia User  |
+------------------------------+
     │
     ▼
+------------------------------+
| API Request Has corporationID|
+------------------------------+
     │
     ▼
FULL DATA LOADED (Modules, Tasks, Facilities)
```

**Short Takeaway:**

The main issue was that Nuxt3 was reading user data from Pinia, while middleware still used the old Nuxt2 store. These two systems were never synchronized, so pages saw `user = null` and sent API calls with no `corporationID`. Synchronizing legacy user → Pinia in middleware, and having Pinia as the single source of truth, fully resolved the issue.

### 5.2 Buefy → Oruga Component Migration

| Component | Issue | Solution |
|-----------|-------|----------|
| o-input | No `expanded` prop | Added Bulma `is-fullwidth` class |
| o-table | Different pagination style | Custom CSS to match Buefy |
| o-checkbox | Label alignment off | Flexbox adjustment in SCSS |
| o-tabs | Border styling different | Border-bottom and active state CSS |

### 5.3 API Structure Modernization

**Before:** Monolithic `server/api/index.js` with many conditionals.

**After:** File-based routes (`server/api/tasks.post.ts`, `documents.post.ts`) – clearer naming, type-safe, independently testable.

### 5.4 Environment Variable Management

**Anti-pattern:** Hard-coding hosts/DB in source.

**Best practice:** Runtime config + `.env.local` (not committed).

```bash
# .env.local
NUXT_FM_HOST=https://10.50.50.85
NUXT_FM_DATABASE=AUGUST_MACK_WEB
NUXT_FM_USERNAME=api_user
NUXT_FM_PASSWORD=********
NUXT_SESSION_SECRET=********
```

### 5.5 CSS Scoping & Global Styles

1. Move global styles to `assets/scss/global.scss` and import via `nuxt.config.ts`.
2. Keep component-specific CSS scoped.

```javascript
// nuxt.config.ts
export default defineNuxtConfig({
  css: [
    '@/assets/scss/global.scss',
    '@/assets/scss/oruga-overrides.scss',
    'bulma/css/bulma.css'
  ]
})
```

### 5.6 🌓 The Dark Mode Mystery: Why Only Some Users Saw a Dark Website

**Scenario:**

A user visited `dev.ecapsolution.com` and saw the entire site in dark mode (black dropdowns, dark search bars, dark tables), while other users saw the normal light UI.

#### 5.6.1 Root Cause: Bulma v1.x Automatic Dark Mode

When we migrated from Nuxt2 → Nuxt3 and moved from Buefy (Bulma 0.9.x) to Oruga (Bulma 1.x), we inherited a new Bulma v1 feature: **automatic dark mode** based on the browser/OS preference.

1. **User OS is in Dark Mode**  
   Windows Settings → Dark theme enabled (sometimes auto-switching at night).

2. **Browser forwards the preference**  
   Edge (system default) reports `prefers-color-scheme: dark`.

3. **Bulma v1 responds automatically**  
   Bulma v1+ applies a `@media (prefers-color-scheme: dark)` override and flips its CSS variables (background/text/borders), so every component inherits the dark palette.

4. **Result**  
   The portal turns dark *only* for users whose device/browser prefers dark.

#### 5.6.2 Why Only Our Site Turned Dark (Not Other Websites)

| Website Type | Auto Dark Mode? | What a dark-mode OS user sees |
|--------------|----------------|------------------------------|
| Most mainstream sites (no auto dark) | ❌ No (ignores preference) | Light UI ✅ |
| Sites with a manual dark toggle | 🔘 Only if user enables | Usually light (unless toggled) ✅ |
| Bulma 0.9.x (Buefy era) | ❌ No auto-dark feature | Light UI ✅ |
| **Our portal (Bulma 1.x via Oruga)** | **✅ Yes (automatic)** | **Dark UI ❌** |

**Key insight:**

This was not an "Edge bug" or a "server issue." It was a real styling behavior introduced by Bulma v1, triggered by the user's OS/browser dark preference.

#### 5.6.3 Why the First "Force Light" CSS Did Not Work

We initially had this near the top of our stylesheet:

```css
html, :root {
  color-scheme: light !important;
}
```

But Bulma's own `@media (prefers-color-scheme: dark)` block runs when the device prefers dark and overrides Bulma's CSS variables later in the cascade. Even if the page "declares" light mode, Bulma variables can still flip to dark values and all components inherit them.

#### 5.6.4 The Fix: Override Bulma Variables Inside the Same Media Query

**Approach:** "Fight fire with fire" – override Bulma's dark-mode variables inside `@media (prefers-color-scheme: dark)` and place it **at the bottom** of our CSS so it wins.

```css
/* ========================================
   FORCE LIGHT MODE - Override Bulma Dark Mode
   MUST BE AT BOTTOM TO WIN CSS CASCADE
   ======================================== */

@media (prefers-color-scheme: dark) {
  :root {
    /* Override Bulma v1 auto-dark variables */
    --bulma-scheme-main-l: 100% !important;
    --bulma-scheme-main-bis-l: 98% !important;
    --bulma-scheme-main-ter-l: 96% !important;
    --bulma-background-l: 96% !important;
    --bulma-text-l: 20% !important;
    --bulma-text-strong-l: 13% !important;
    --bulma-border-l: 86% !important;

    --bulma-white-on-scheme-l: 100% !important;
    --bulma-black-on-scheme-l: 0% !important;
    --bulma-light-on-scheme-l: 96% !important;
    --bulma-dark-on-scheme-l: 12% !important;
    --bulma-text-on-scheme-l: 20% !important;

    color-scheme: light !important;
  }

  html, body {
    background-color: #F0F0F8 !important;
    color: #000 !important;
  }
}
```

#### 5.6.5 Secondary Issue: Button Colors (Over-Targeting)

During the first pass, a broad rule unintentionally changed custom button colors:

```css
/* ❌ Too broad: breaks custom button styling */
.button:not(.is-primary) {
  background-color: white !important;
}
```

We narrowed the selector so only "plain" buttons are forced, while class-based buttons keep their intended styling:

```css
/* ✅ Only affect buttons WITHOUT Bulma modifier classes */
.button:not([class*="is-"]) {
  background-color: white !important;
}

/* ✅ Preserve class-based buttons */
.button.is-primary {
  background-color: #3273dc !important;
  color: white !important;
}

.button.is-light {
  background-color: whitesmoke !important;
  color: rgba(0, 0, 0, 0.7) !important;
}
```

#### 5.6.6 Quick Diagnostic Script (Browser Console)

```javascript
console.clear();
console.log('%c=== 🌓 DARK MODE DIAGNOSTIC REPORT ===', 'font-size: 16px; font-weight: bold; color: #3273dc');
console.log('');

// 1. Browser Preference
console.log('%c1️⃣ BROWSER PREFERENCE:', 'font-weight: bold; color: #48c78e');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
console.log('  Prefers Dark Mode:', prefersDark ? '❌ YES (dark detected)' : '✅ NO');
console.log('  Prefers Light Mode:', prefersLight ? '✅ YES' : '❌ NO');
console.log('');

// 2. Document Color Scheme
console.log('%c2️⃣ DOCUMENT COLOR SCHEME:', 'font-weight: bold; color: #48c78e');
const colorScheme = getComputedStyle(document.documentElement).colorScheme;
console.log('  Color Scheme:', colorScheme === 'light' ? '✅ light' : `❌ ${colorScheme}`);
console.log('');

// 3. Colors
console.log('%c3️⃣ ACTUAL COLORS:', 'font-weight: bold; color: #48c78e');
const bgColor = getComputedStyle(document.body).backgroundColor;
const textColor = getComputedStyle(document.body).color;
console.log('  Background:', bgColor);
console.log('  Text:', textColor);
console.log('');

// 4. Bulma Variables
console.log('%c4️⃣ BULMA CSS VARIABLES:', 'font-weight: bold; color: #48c78e');
const root = getComputedStyle(document.documentElement);
const bulmaMain = root.getPropertyValue('--bulma-scheme-main') || root.getPropertyValue('--bulma-scheme-main-l');
const bulmaText = root.getPropertyValue('--bulma-text') || root.getPropertyValue('--bulma-text-l');
console.log('  --bulma-scheme-main:', bulmaMain || 'Not found');
console.log('  --bulma-text:', bulmaText || 'Not found');
console.log('');

// 5. Verdict
console.log('%c5️⃣ VERDICT:', 'font-weight: bold; color: #48c78e');
if (!prefersDark && colorScheme === 'light') {
  console.log('%c  ✅ PERFECT! No dark mode detected.', 'color: #48c78e; font-weight: bold');
} else if (prefersDark && colorScheme === 'light') {
  console.log('%c  ✅ GOOD! Dark preference detected but override working.', 'color: #48c78e; font-weight: bold');
} else if (prefersDark && colorScheme !== 'light') {
  console.log('%c  ❌ ISSUE! Dark mode is active. Check your CSS override.', 'color: #f14668; font-weight: bold');
} else {
  console.log('%c  ⚠️ UNKNOWN STATE. Manual investigation needed.', 'color: #ffe08a; font-weight: bold');
}

console.log('');
console.log('%c=== END REPORT ===', 'font-size: 16px; font-weight: bold; color: #3273dc');
```

#### 5.6.7 What to Check When Dark Mode Appears

- Browser DevTools → Rendering panel → emulate `prefers-color-scheme` (dark/light)
- Network tab → confirm CSS assets load (status 200)
- Elements tab → confirm your override block exists and is loaded last
- Browser flags/extensions → disable "auto dark mode" features if enabled
- Hard refresh: `Ctrl + Shift + R`

**Final outcome:**

The portal stays light for everyone, regardless of OS/browser dark mode, while preserving intended button styling.

---

## 6. FileMaker Integration Deep Dive

### 6.1 The ECONNREFUSED 127.0.0.1:8989 Error

**Complete Error Message:**

```json
{
  "messages": [{
    "message": "connect ECONNREFUSED 127.0.0.1:8989",
    "code": "3"
  }],
  "response": {}
}
```

**Debugging Process:**

1. **Verify Nuxt3 Server:** Confirmed running correctly on localhost:3001
2. **Log Request URLs:** Output showed correct target (https://10.50.50.85)
3. **Reproduce Outside Nuxt:** Used PowerShell to test – same error occurred
4. **Conclusion:** FileMaker server configuration issue, not Nuxt3

### 6.2 Root Cause Analysis

FileMaker Web Publishing Engine was configured to proxy requests through an internal service on `127.0.0.1:8989`. This service was either not running, misconfigured, or disabled.

### 6.3 Resolution Steps

1. Access FileMaker Server Admin Console
2. Navigate to Web Publishing Engine settings
3. Verify Data API is enabled
4. Correct or disable the 127.0.0.1:8989 proxy requirement
5. Validate connection – immediate success after fix

**Result:** No Nuxt3 code changes required. The issue was entirely server-side configuration.

### 6.4 FileMaker Integration Architecture

**Authentication Flow:**

```javascript
// server/utils/filemaker.ts

export async function getAuthToken(event: H3Event) {
  const session = await useSession(event)
  
  // Check cache (14-minute token lifetime)
  if (session.data.fmToken && 
      session.data.fmTokenExpiry > Date.now()) {
    return session.data.fmToken
  }
  
  const config = useRuntimeConfig()
  const candidates = [
    '/fmi/data/vLatest',  // Try latest first
    '/fmi/data/v1'        // Fallback to v1
  ]
  
  for (const path of candidates) {
    try {
      const response = await $fetch(
        `${config.fmHost}${path}/databases/${config.fmDatabase}/sessions`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Basic ${btoa(`${config.fmUsername}:${config.fmPassword}`)}`
          }
        }
      )
      
      // Cache token in session
      session.data.fmToken = response.response.token
      session.data.fmTokenExpiry = Date.now() + (14 * 60 * 1000)
      await session.save()
      
      return response.response.token
    } catch (error) {
      console.error(`[FileMaker] ${path} failed:`, error.message)
    }
  }
  
  throw createError({
    statusCode: 500,
    message: 'Unable to authenticate with FileMaker'
  })
}
```

### 6.5 Monitoring Recommendations for FileMaker

- Log all FileMaker API calls with timings
- Track auth failures & token refresh frequency
- Alert on repeated failures

---

## 7. Security and Why Nuxt 3 Uses Nitro Routes

### 7.1 Environment Security Checklist

**Security Best Practices:**
- ✓ Never commit .env files to Git
- ✓ Use .env.example template (without real values)
- ✓ Private keys only accessible in server/ directory
- ✓ Public keys explicitly marked in runtimeConfig.public
- ✓ Rotate secrets regularly (quarterly minimum)

**Example .env.example Template:**

```bash
# FileMaker Configuration
NUXT_FM_HOST=https://your-filemaker-server.com
NUXT_FM_DATABASE=your_database_name
NUXT_FM_USERNAME=api_user
NUXT_FM_PASSWORD=your_secure_password

# Session Secret (generate with: openssl rand -base64 32)
NUXT_SESSION_SECRET=your_random_32_char_string
```

### 7.2 Code Quality Standards

**File Naming Conventions:**
- **Components:** PascalCase.vue (e.g., TaskTable.vue)
- **Pages:** kebab-case.vue (e.g., facility-detail.vue)
- **Stores:** camelCase.ts (e.g., useAppStore.ts)
- **Server routes:** endpoint.method.ts (e.g., tasks.post.ts)

### 7.3 Why Nuxt 3 Uses `server/api/*.get.ts` / `*.post.ts` (Nitro File-Based Routes)

In Nuxt 2, eCAP used a single "monolithic" API file (example: `server/api/index.js`) that manually inspected the URL and then routed logic through many `if/else` blocks. That works, but it becomes hard to maintain as APIs grow.

In Nuxt 3, the server is powered by **Nitro**, and Nitro supports **file-based API routing**. That means each API endpoint lives in its own file under `server/api/`, and the filename determines the route + HTTP method:

| File | Becomes Route | Why it's good |
|------|---------------|---------------|
| `server/api/tasks.post.ts` | `POST /api/tasks` | Clear ownership of logic; easy to test and debug |
| `server/api/auth/login.post.ts` | `POST /api/auth/login` | Auth routes are organized and isolated |
| `server/api/health.get.ts` | `GET /api/health` | Perfect for uptime checks and IIS troubleshooting |

- **Method safety:** Having `.post.ts` vs `.get.ts` makes it harder to accidentally accept the wrong HTTP method.
- **Maintainability:** Smaller files, fewer conflicts, clearer diffs in Git.
- **Debugging:** If "Documents download" fails, you go straight to `server/api/singleDocument.post.ts` instead of searching a huge file.
- **Security:** Easier to apply auth checks consistently (middleware, shared utilities) and avoid accidental exposure.

### 7.4 Code Cleanup Checklist

- Remove unused Nuxt2 components & Vuex files
- Eliminate dead branches & duplicate logic (move to composables)
- Prefer Nuxt auto-imports where applicable

### 7.5 Dependency Management

| Frequency | Action | Command |
|-----------|--------|---------|
| Monthly | Patch version updates | `npm update` |
| Quarterly | Minor version updates | Review changelog, then update |
| Annually | Major version updates | With dedicated testing sprint |
| Weekly | Security scanning | `npm audit` |

---

## 8. Deployment Guide

### 8.1 Dev → Git → Main → Server Deploy (Step-by-Step)

This is the exact end-to-end workflow we follow for eCAP, from making changes locally to deploying on the server. The goal is to avoid confusion, avoid accidental merges, and avoid downtime (502) caused by the app being tied to a user login session.

#### A) Local Dev (make + test changes)

```bash
cd C:\august-mack-ecap

# Make sure you're on your working branch
git checkout feature/dev
git pull origin feature/dev

# Install deps if needed (only when package-lock/package.json changed)
npm install

# Run local dev (hot reload)
npm run dev -p 3001
```

- **cd C:\august-mack-ecap** → moves into the project folder (so Git + npm commands run in the correct repo).
- **git checkout feature/dev** → switches you to the working branch where you do day-to-day changes.
- **git pull origin feature/dev** → downloads the latest commits from GitHub for that same branch (prevents working on an outdated copy).
- **npm install** → installs dependencies from `package-lock.json`. Only needed when dependencies changed.
- **npm run dev -p 3001** → runs Nuxt in development mode (hot reload, easiest to test changes).

#### B) Save work to Git (feature/dev)

```bash
git status
git add .
git commit -m "Describe your change clearly"
git push origin feature/dev
```

- **git status** → shows what files changed (your "what will I commit?" checkpoint).
- **git add .** → stages your changed files (selects what goes into the next commit).
- **git commit -m "..."** → creates a saved checkpoint in local Git history with a message.
- **git push origin feature/dev** → uploads your commits to GitHub (so they're backed up and shareable).

#### C) Merge feature/dev → main (release step)

```bash
git checkout main
git pull origin main
git merge feature/dev
git push origin main
```

- **git checkout main** → switches to the release branch.
- **git pull origin main** → ensures your local main matches GitHub main before merging (avoids conflicts and accidental overwrites).
- **git merge feature/dev** → brings all tested changes from feature/dev into main.
- **git push origin main** → publishes the updated main branch to GitHub (this is the "release is ready" moment).

#### D) Deploy on server (pull + build + restart PM2)

```bash
cd C:\august-mack-ecap

git checkout main
git pull origin main

npm install
npm run build

# Always point to the SYSTEM PM2 instance (service-managed)
$Env:PM2_HOME="C:\ProgramData\pm2\home"

pm2 restart ecap-portal
pm2 save

# quick health check (confirm Node responds locally so IIS won't 502)
curl http://127.0.0.1:3333/ -UseBasicParsing
```

- **git pull origin main** → pulls the release code onto the server.
- **npm run build** → produces the production output in `.output/` (this is what Nuxt runs in production).
- **pm2 restart ecap-portal** → restarts the running Node process so it loads the newest build.
- **pm2 save** → updates PM2's saved process list so the same app starts after server reboot.
- **curl http://127.0.0.1:3333/** → confirms Node is responding locally; if this fails, IIS will show 502.

### 8.2 📝 Git Merge Commit Screen – Quick Notes

**Purpose:**

This section explains the Git merge commit screen that appears during a successful branch merge. It is expected behavior and does *not* indicate an error.

#### 🔹 When Does This Screen Appear?

This screen appears when you run a Git merge that requires a commit, for example:

```bash
git merge feature/dev
```

Git opens a text editor (commonly **nano**) to allow you to confirm the merge with a commit message.

#### 🔹 What Does It Mean?

- Git successfully combined two branches
- A merge commit is required to finalize the operation
- This is **normal and expected behavior**
- No errors or conflicts occurred

**Status:** Merge succeeded – Git is waiting for confirmation.

#### 🔹 What Message Should Be Used?

You may keep the default message or provide a short, clear description such as:

```
Merge feature/dev into main
```

or

```
Bulma dark theme fix
```

Short and descriptive messages are preferred.

#### 🔹 What To Do On This Screen (Nano Editor)

1. **Save the commit message**  
   `CTRL + O`, then press **ENTER**

2. **Exit the editor**  
   `CTRL + X`

#### 🔹 What Happens After Saving?

- Git creates the merge commit
- You return to the terminal
- The merge process is complete

Verify with:

```bash
git status
```

#### 🔹 Final Required Step

**Important:** Push the merge commit to the remote repository to finalize the change.

```bash
git push origin main
```

(Replace `main` with the appropriate target branch if needed.)

#### 🔹 One-Line Summary

**Summary:** The merge commit screen means *"Git finished merging – please confirm the commit message."* Save, exit, and push.

### 8.3 Monitoring & Logging

**Application Logs:**

```bash
# PM2 logs
pm2 logs ecap-portal

# Windows Event Viewer
# Check under "Application" for PM2 / Node-related entries
```

- Use `pm2 logs ecap-portal` and Windows Event Viewer
- Expose `/api/health` JSON for uptime monitors
- External monitoring (e.g., UptimeRobot): alert on 5xx or >5s responses; daily health emails

### 8.4 Environment Configuration (Production)

```bash
# Server
PORT=3001
NODE_ENV=production

# FileMaker Production
NUXT_FM_HOST=https://filemaker.production.com
NUXT_FM_DATABASE=ECAP_PRODUCTION
NUXT_FM_USERNAME=prod_api_user
NUXT_FM_PASSWORD=***SECURE_PASSWORD***

# Deltek Vantagepoint Production
NUXT_VP_SQL_SERVER=VP-PROD-SQL
NUXT_VP_DATABASE=VantagePoint_Production

# Session Security
NUXT_SESSION_SECRET=***GENERATE_RANDOM_32_CHARS***
NUXT_SESSION_COOKIE_SECURE=true
NUXT_SESSION_COOKIE_HTTPONLY=true
```

---

## 9. Future Roadmap

### 9.1 Short-Term Enhancements (3–6 Months)

**Email Notifications:**
- Task due date reminders
- Document approval workflows
- Weekly digest of pending items

**Enhanced Dashboards:**
- Compliance status charts by facility and corporation
- Task completion trends and overdue metrics
- Document library analytics (by type, age, usage)

**Mobile Optimization:**
- Responsive redesign for tablets and larger phones
- Touch-friendly interactions for tables and filters
- Offline capability exploration for field work

### 9.2 Medium-Term Features (6–12 Months)

**Deltek Vantagepoint Deep Integration:**
- Real-time project financial data in the portal
- Resource allocation visibility for PMs
- Automated timesheet integration and validation

**Advanced Reporting:**
- Custom report builder for internal users
- Scheduled report generation
- Exports to Excel/PDF with standard templates

**Client Portal Enhancements:**
- Self-service document upload
- Facility contact management
- Task and compliance status visibility for clients

### 9.3 Long-Term Vision (12+ Months)

**AI-Powered Features:**
- Intelligent task prioritization using historical data
- Automated compliance summaries from reports and documents
- Predictive due-date and risk alerts

**API Platform:**
- RESTful API for third-party integrations
- Webhook support for external systems
- OAuth-based authentication for partners

**Advanced Analytics:**
- Predictive compliance risk modeling
- Resource optimization and utilization recommendations
- Custom KPI tracking for leadership dashboards

### 9.4 Technical Debt Reduction

Ongoing priorities:
- Comprehensive unit test coverage (target: 80%)
- End-to-end integration tests for core workflows
- Performance optimization (Lighthouse and Web Vitals)
- Accessibility compliance (WCAG 2.1 AA)

---

## 10. Appendices

### Appendix A: Glossary of Terms

- **eCAP:** Environmental Compliance and Projects Portal
- **Nuxt:** Progressive JavaScript framework based on Vue
- **Nitro:** Server engine used by Nuxt 3
- **Pinia:** State management library for Vue 3
- **FileMaker:** Database platform for custom business applications
- **Deltek Vantagepoint (VP):** Project and financial management system
- **SSR:** Server-Side Rendering
- **SPA:** Single Page Application
- **HMR:** Hot Module Replacement

### Appendix B: Common Issues & Troubleshooting

**Issue: `nitro.json` not found**

**Cause:** Attempting to run preview before a production build.

**Solution:**

```bash
npm run build
npm run preview
```

**Issue: Port already in use**

**Solution (Windows PowerShell):**

```powershell
# Find process using port
netstat -ano | findstr :3001

# Kill process (replace PID)
taskkill /PID [process_id] /F

# Or use different port
PORT=3002 npm run dev
```

**Issue: FileMaker authentication fails**

- Verify FileMaker Data API is enabled in the Admin Console
- Check credentials in `.env.local`
- Test connection with Postman / curl / PowerShell
- Review FileMaker Server logs for more detail

### Appendix C: Key File Reference

**Critical Configuration Files:**
- `nuxt.config.ts` – Nuxt configuration
- `.env.local` – Environment variables (not in Git)
- `package.json` – Dependencies and scripts
- `ecosystem.config.js` – PM2 service configuration

**Key Source Directories:**
- `pages/` – Route-based UI pages
- `server/api/` – Backend API endpoints
- `stores/` – Pinia state management
- `components/` – Reusable Vue components

### Appendix D: Migration Timeline

| Phase | Timeline | Highlights |
|-------|----------|------------|
| Phase 1: Foundation | Weeks 1–2 | Set up Nuxt3 project structure; configure build and dev environment; implement authentication and routing. |
| Phase 2: Core Modules | Weeks 3–6 | Migrate Dashboard, Facilities, Tasks, Documents modules. |
| Phase 3: Polish & Testing | Weeks 7–8 | Visual parity verification, bug fixes, performance optimization, documentation. |
| Phase 4: Deployment | Week 9 | Production build testing, staging deployment and validation, production deployment, post-launch monitoring. |

---

## 11. Difference Between npm and PM2

### 11.1 Conceptual Difference

#### npm

**What it is:**
- A package manager for installing libraries.
- A script runner for commands defined in `package.json`.

**How it behaves:**

```bash
npm run dev
npm run start
```

- Starts your Nuxt/Node app **in the current terminal window**.
- The process is tied to that session.

**Limitations:**
- The app stops when the terminal closes.
- The app stops when the user logs out.
- The app stops when the server restarts.
- The app stops if the app crashes.

**Meaning:** `npm` is great for **temporary / development runs**, but is **not suitable as a production process manager**.

#### PM2

**What it is:**
- A Node.js **process manager**, similar to a lightweight service manager.

**What PM2 does:**
- Runs your app in the background (daemonized).
- Restarts automatically if it crashes.
- Can start apps automatically after server reboot.
- Saves logs for each app.
- Manages multiple apps with names and configs.

**Meaning:** `pm2` runs your app **"forever" in the background**, like a system service, and is appropriate for production.

From this point on, the app runs as a background service. PM2 will restart it on crashes and after reboots. This is the recommended way to run Nuxt/Node apps in production.

### 11.2 Quick Feature Comparison

| Feature | `npm run` | `pm2` |
|---------|-----------|-------|
| Runs app | Yes | Yes |
| Runs in background | ❌ No | ✅ Yes |
| Survives server reboot | ❌ No | ✅ Yes |
| Restarts on crash | ❌ No | ✅ Yes |
| Good for production | ❌ No | ✅ Yes |
| Best for development only | ✅ Yes | ❌ Typically no |

**Final Summary:**

Use `npm run dev` and `npm run start` for development and simple local testing. Use `pm2` in production to keep the Nuxt/Node app running 24/7 with automatic restarts and startup on reboot.

---

## 12. Git Branching Workflow for ECAP Portal Development

This section defines a simple, safe Git workflow for the eCAP Portal repository. It covers both a solo-developer setup (only you touching the repo) and a team workflow (multiple developers working in parallel).

### 12.1 Branching Models

| Scenario | Recommended Branches |
|----------|---------------------|
| Solo workflow – only you working | `main` + `feature/dev` |
| Team workflow – multiple developers | `main` + short-lived `feature/*` branches |

You can later extract this section into a dedicated `GIT_WORKFLOW.md` file if desired.

### 12.2 Solo Workflow – Using `feature/dev`

#### 12.2.1 One-Time Setup

Goal: keep `main` always clean and production-ready, and do all day-to-day work in `feature/dev`.

```bash
git checkout main
git pull origin main
git checkout -b feature/dev
git push -u origin feature/dev
```

- **main** → always stable, matches production.
- **feature/dev** → your working branch for ongoing changes.

#### 12.2.2 Daily Start-of-Day Routine

Every time you sit down to work, sync with the latest `main` first:

```bash
# 1) Get latest production-ready code
git checkout main
git pull origin main

# 2) Bring those changes into your dev branch
git checkout feature/dev
git merge main

# 3) Run the app locally
npm install        # only if dependencies changed
npm run dev
```

This avoids surprise conflicts and keeps your dev branch aligned with production.

#### 12.2.3 Saving a Chunk of Work

When you finish a logical piece of work (bug fix, small feature, etc.):

```bash
git status                    # see what changed
git add .                     # or add specific files
git commit -m "Describe what you did"
git push origin feature/dev   # push to GitHub
```

Each commit message should clearly describe what changed so that future debugging is easier.

#### 12.2.4 Promoting `feature/dev` to `main`

Once your changes are fully tested in `feature/dev` and ready for deployment:

```bash
# 1) Make sure dev branch is pushed
git checkout feature/dev
git push origin feature/dev

# 2) Merge dev → main
git checkout main
git pull origin main          # safety sync
git merge feature/dev
git push origin main          # update GitHub main
```

If your company prefers Pull Requests, you would create a PR from `feature/dev` into `main` instead of merging locally, but the concept is the same.

### 12.3 Team Workflow – Feature Branches per Task

Use this when more than one developer works on the eCAP Portal, or when you want very clean history per task/feature.

#### 12.3.1 Branch Types

- `main` → always stable and deployable.
- `feature/<task-name>` → one per feature or bugfix.
- Optional: `hotfix/<issue>` for urgent production fixes.

**Examples:**
- `feature/nuxt3-documents-page`
- `feature/fm-token-retry`
- `bugfix/login-timeout`

#### 12.3.2 Starting a New Task

Always start from the latest `main`, not from an old feature branch:

```bash
git checkout main
git pull origin main
git checkout -b feature/nuxt3-documents-cleanup

npm install         # only if needed
npm run dev
```

#### 12.3.3 Working and Pushing

Commit as often as you need while you work:

```bash
git status
git add .
git commit -m "Add date filters to documents table"
git push -u origin feature/nuxt3-documents-cleanup
```

Later commits on the same branch are just:

```bash
git add .
git commit -m "Fix FM token logging in FileMaker util"
git push
```

#### 12.3.4 Merging Back to `main`

**Preferred (team):** GitHub Pull Request.

1. Push your branch to GitHub.
2. Open a PR: *base = main*, *compare = feature/nuxt3-documents-cleanup*.
3. Get review → approve → merge.

**Alternative (local merge):**

```bash
git checkout main
git pull origin main
git merge feature/nuxt3-documents-cleanup
git push origin main
```

#### 12.3.5 Cleaning Up Old Branches

After a feature is merged:

```bash
# Local cleanup
git branch -d feature/nuxt3-documents-cleanup

# Remote cleanup
git push origin --delete feature/nuxt3-documents-cleanup
```

### 12.4 Quick Reference Summary

| Action | Solo (feature/dev) | Team (feature/*) |
|--------|-------------------|------------------|
| Start work | `git checkout main`<br/>`git pull origin main`<br/>`git checkout feature/dev`<br/>`git merge main` | `git checkout main`<br/>`git pull origin main`<br/>`git checkout -b feature/task-name` |
| Save work | `git add .` → `git commit -m "..."` → `git push origin feature/dev` | `git add .` → `git commit -m "..."` → `git push -u origin feature/task-name` |
| Deploy to production | Merge `feature/dev` → `main`, then deploy from `main` | Merge `feature/task-name` → `main` (PR), then deploy from `main` |

---

## 13. Hosting the Nuxt 3 ECAP Portal on Windows Server Using PM2 (Full Explanation)

This section provides a deeper explanation of how and why we host the Nuxt 3 eCAP Portal using PM2 on a Windows Server. It complements Section 8 (Deployment Guide) and Section 11 (Difference Between npm and PM2).

### 13.1 Why PM2 Instead of Just `npm run start`?

- **npm** starts the app only while the PowerShell window is open.
- The app stops when the user logs out or the server reboots.
- There is no built-in monitoring or auto-restart on crash.

For an internal production portal used by staff, we need the app to behave like a service:

- Run 24/7 in the background.
- Restart automatically if it crashes.
- Start automatically when Windows boots.

**PM2** is a Node.js process manager that gives us exactly that: daemonized processes, auto-restart, logs, and startup integration.

### 13.2 Windows vs. Linux – Startup & Services

Most PM2 documentation assumes Linux (systemd/upstart). On Linux, `pm2 startup` can generate a system service automatically. On Windows, there is no systemd – so `pm2 startup` does **not** create a reliable Windows Service by itself.

**Key risk on Windows:** if PM2 is tied to an interactive user profile, the Node process may stop when that user logs out (or an RDP session ends). When Node stops, IIS cannot reach it and you see **502 Bad Gateway**.

#### 13.2.1 Why Logout Caused 502 Originally

- PM2 was installed/managed under an interactive user (e.g., `AMEINDY\sgupta`).
- PM2's process list and runtime lived under that user's PM2 home directory.
- When the session ended, PM2/Node was not guaranteed to keep running → IIS reverse proxy returned 502.

#### 13.2.2 The Fix: System PM2 Home + Service Account

We standardized PM2 to a system-wide home and verified the Node process runs as a service account:

```powershell
$Env:PM2_HOME="C:\ProgramData\pm2\home"
$ecapPid = pm2 pid ecap-portal
Get-Process -Id $ecapPid -IncludeUserName | Select Id,ProcessName,UserName
```

**Expected result:** `UserName = NT AUTHORITY\LOCAL SERVICE`. This survives logout, so IIS no longer 502s just because someone logged out.

#### 13.2.3 Why We Avoid the Older Windows Helpers

- `pm2-windows-startup`: login-based (starts after a user logs in). Not reliable for servers.
- `pm2-windows-service`: creates a service, but it's unmaintained and can be fragile on newer Node versions; also often defaults to overly-privileged accounts.

**What we use instead:** a newer community-based PM2 service installer (pm2-installer) that sets up PM2 as a real Windows service with least privilege and a consistent `PM2_HOME`.

### 13.3 What Nuxt 3 Runs in Production

In development we use `npm run dev`, but in production we must build the app first:

```bash
npm run build
```

This generates a production server entry point at:

```
.output/server/index.mjs
```

PM2 should run this file, not `npm run dev`. For example:

```bash
pm2 start .output/server/index.mjs --name "ecap-portal"
```

### 13.4 Why We Use `ecosystem.config.cjs`

Originally we tried using `ecosystem.config.js`, but with Node 20 + Nuxt 3 (ES Modules by default), PM2 threw:

```
ReferenceError: module is not defined
```

PM2 expects the config file to be CommonJS. Renaming to `ecosystem.config.cjs` fixes this and lets us use `module.exports` syntax:

```javascript
// ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: 'ecap-portal',                     // PM2 process name
      cwd: 'C:/august-mack-ecap/nuxt3',        // project folder
      script: '.output/server/index.mjs',      // Nuxt 3 production server
      interpreter: 'node',
      env: { NODE_ENV: 'production', PORT: 3001 }
    }
  ]
}
```

### 13.5 Full Startup Flow When the Server Boots

1. **Windows boots.**
2. **PM2 Windows Service starts automatically** (installed via pm2-installer) under `NT AUTHORITY\LOCAL SERVICE`.
3. PM2 loads the saved process list from `dump.pm2` located under the system PM2 home: `C:\ProgramData\pm2\home`.
4. PM2 starts the `ecap-portal` app using `.output/server/index.mjs`.
5. IIS receives HTTPS traffic on port 443 and reverse-proxies it to Node on the internal port (e.g., `3333`).

Users never see Node or PM2 directly – they simply access `https://dev.ecapsolution.com` over IIS.

### 13.6 What We Fixed in the Final Setup

| Issue | Fix |
|-------|-----|
| 502 Bad Gateway after logout / RDP session ends | Moved PM2 to a **system** PM2 home (`C:\ProgramData\pm2\home`) and ensured the Node process runs under `NT AUTHORITY\LOCAL SERVICE` (not an interactive user). |
| PM2 refusing config file / `module is not defined` | Use `ecosystem.config.cjs` (CommonJS) for PM2 config on Node 20+ / Nuxt 3. |
| App not starting automatically after reboot | Installed PM2 as a real Windows Service using a newer installer (pm2-installer) so it starts at boot without requiring a user login; run `pm2 save` to persist the process list. |
| PDF download / document open failing under PM2 (EPERM) | Granted the service account write permissions to `C:\august-mack-ecap\public\temp` using `icacls`. This was a Windows permission issue, not a Nuxt build issue. |

### 13.7 Deployment Workflow for Admins (Server-Side)

Once `main` has the latest code and you are ready to deploy to the dev/prod server:

**Tip:** Keep this command block "copy/paste ready." Put explanations in the bullet list below (Section 12.5) so the deployment steps stay fast and mistake-proof.

```powershell
# Go to project folder
cd C:\august-mack-ecap

# Pull latest release code
git checkout main
git pull origin main

# Install deps (only needed if package-lock/package.json changed)
npm install

# Build production output
npm run build

# Always manage the SYSTEM PM2 instance
$Env:PM2_HOME="C:\ProgramData\pm2\home"

# Restart the app
pm2 restart ecap-portal
pm2 save

# Quick local health check (match the internal IIS proxy port)
curl http://127.0.0.1:3333/ -UseBasicParsing
```

**Port note:** If IIS proxies to `3001` (or another port), change the curl URL accordingly. The goal is: *Node responds locally* before you assume IIS is the issue.

### 13.8 Security Considerations

- Secrets (FileMaker credentials, session secrets, etc.) are stored in `.env` / runtime config, not in Git.
- `.gitignore` is configured so no secret files are committed.
- Only IIS exposes port 443 externally; Node/PM2 run on an internal port (e.g., 3001).
- PM2 isolates the Node process and restarts it if it crashes, reducing downtime.

### 13.9 Troubleshooting Checklist

- **Always target the system PM2 instance:**
  ```powershell
  $Env:PM2_HOME="C:\ProgramData\pm2\home"
  ```

- **App down / IIS shows 502?** → confirm Node is up locally:
  ```powershell
  curl http://127.0.0.1:3333/ -UseBasicParsing
  ```

- **Is the PM2 process running?** →
  ```bash
  pm2 status
  pm2 pid ecap-portal
  ```

- **Who is running Node?** (should be Local Service) →
  ```powershell
  $pid = pm2 pid ecap-portal
  Get-Process -Id $pid -IncludeUserName | Select Id,ProcessName,UserName
  ```

- **Errors?** → inspect logs:
  ```bash
  pm2 logs ecap-portal
  ```

- **PDF/document endpoints failing with EPERM?** → verify folder permissions for the service account:
  ```powershell
  icacls "C:\august-mack-ecap\public\temp"
  ```
  If needed, grant Modify to the service identity used on your server (example):
  ```powershell
  icacls "C:\august-mack-ecap\public\temp" /grant "VM-AME-ECAP\dbservices:(OI)(CI)(M)" /T
  ```
  *No rebuild is required* for permission-only fixes.

- **Completely reset PM2 app entry:**
  ```bash
  pm2 delete ecap-portal
  pm2 start ecosystem.config.cjs --only ecap-portal
  pm2 save
  ```

Together with the deployment steps in Section 8 and the conceptual comparison in Section 11, this section makes Windows + PM2 hosting for the Nuxt 3 eCAP Portal repeatable for future admins.

### 13.10 What is `$Env:PM2_HOME` and why we set it?

**Command:**
```powershell
$Env:PM2_HOME="C:\ProgramData\pm2\home"
```

**What it does:** This sets an environment variable in **PowerShell** (for the *current terminal session*) that tells PM2 where its "home" folder is — basically where PM2 stores and reads its operating data ("PM2's brain").

**What lives in PM2_HOME:**
- Saved process list (`dump.pm2`) — what PM2 restores on boot
- Logs for apps
- PIDs and runtime metadata
- PM2 modules/config

**Why it matters on our Windows Server:**
- If you *don't* set it, PM2 often defaults to your user profile location (example: `C:\Users\sgupta\AppData\Roaming\pm2`).
- That can mean you accidentally manage a different PM2 "world" tied to your login instead of the **service-managed** PM2 instance.
- By setting `PM2_HOME` to `C:\ProgramData\pm2\home`, you are explicitly controlling the **system PM2 instance** (the one running under **NT AUTHORITY\LOCAL SERVICE**), which survives logout/reboot and prevents "logout → 502" situations.

**Important:** This only applies to the current PowerShell window. If you open a new terminal, you must set it again unless IT has configured it permanently as a system environment variable.

---

## 14. Data-Leak Flash Before Login (Root Cause + Fix)

### What was the data-leak issue?

Users could briefly see dashboard data (**facilities, tasks, documents**) for a split second **before login**, or **after logout**. The UI would flash real content and then immediately redirect to `/login`.

**What it looked like:**

A flash of dashboard content → then an immediate redirect to `/login` — even though the user was not authenticated.

### Why this happened (root cause)

This was a **frontend hydration + timing issue**. The page rendered and Vue components mounted **before** the authentication/session check finished. Because the Pinia store still had stale values from a previous session (or from client memory), the UI rendered using that old state for a brief moment.

- Nuxt renders the page
- Vue components mount before auth check finishes
- Pinia store still contains old: `user`, `ui`, `facilities`, etc.
- UI renders stale data
- Session check runs afterward → redirect to `/login`

**Important clarification:**

This was **NOT** a backend breach, **NOT** a FileMaker permission issue, and **NOT** an API auth bypass. Protected API routes did not return data without a valid session. The issue was the **order of frontend rendering vs. auth confirmation**.

### What we fixed (actual solution)

**✅ 1) Centralized session hydration (before UI renders)**

We added a single session initialization step that runs early and ensures auth state is known **before** protected UI renders. If no valid session exists, we immediately clear the store.

```javascript
/* conceptual pattern */
const data = await $fetch('/api/session', { credentials: 'include' })

if (!data?.user) {
  appStore.SET_USER(null)
  appStore.SET_UI(defaultUI)
  appStore.SET_FACILITIES([])
  appStore.SET_TASKS([])
  appStore.SET_DOCUMENTS([])
} else {
  appStore.SET_USER(data.user)
}
```

**✅ 2) Server-side session enforcement (Nitro middleware)**

We enforced session presence on the server for all `/api/*` routes, so private data never returns without authentication. This also prevents accidental exposure if a new API route is created in the future.

**✅ 3) Forced store reset on logout / unauthenticated state**

When the session is invalid or the user logs out, we reset all sensitive UI data. This guarantees no leftover data can be rendered.

**Guarantee:**
- ❌ No stale state
- ❌ No flash of protected content
- ✅ Auth is confirmed before protected UI appears

### Why we created these files

**1) `server/middleware/00.session.ts`**

**What it does:** Creates a consistent server-side session "bucket" for every request.

- Reads/sets the session cookie
- Attaches session data to `event.context`
- Provides a reliable place to store: `loggedIn`, `authUser`, cached tokens, etc.

**Why needed:** Nitro requests are stateless by default; without this, auth state can't be reliably shared across API calls.

**2) `server/middleware/01.auth.ts`**

**What it does:** A global auth gate for APIs.

- Allows public routes like `/api/auth/login`, `/api/session`
- Blocks all other `/api/*` routes unless the session is authenticated

**Why needed:** Prevents "per-route" security mistakes where someone forgets to add auth checks to a new endpoint.

**3) Why we changed `logout.get.ts`**

Previously, logout used `useSession()` from `h3`, which can create/use a **different session system** than our custom middleware session. That meant logout was clearing the wrong session bucket.

**Fix:** We updated logout to clear the same session object created by `00.session.ts`:

```javascript
/* conceptual pattern */
event.context.sessionData.loggedIn = false
event.context.sessionData.authUser = null
```

### Final security outcome

| Area | Status |
|------|--------|
| Backend API protection | ✅ Secure |
| Session validation | ✅ Enforced |
| Frontend render order | ✅ Fixed |
| Data flash risk | ❌ Eliminated |

### Recommended Git commit message

```
Fix auth hydration timing to prevent unauthenticated UI data exposure

- Centralized session handling + early /api/session hydration
- Added server session middleware (00.session.ts)
- Added global API auth guard (01.auth.ts)
- Updated logout to clear the correct session bucket
- Reset Pinia/UI state on unauthenticated state to prevent stale render flash
```

---

## 15. End-to-End Explanation (Quick + Detailed)

### 15.1 Explanation (for a meeting)

- We migrated eCAP from Nuxt2/Vue2 to Nuxt3/Vue3 to remove EOL risk and modernize the stack.
- Nuxt3 uses Nitro file-based API routes (`server/api/*.get.ts`, `*.post.ts`) instead of one giant API dispatcher.
- Production requires `npm run build` to generate `.output/`; IIS reverse-proxies HTTPS to Node on an internal port.
- We run Node under PM2 as a Windows service (LOCAL SERVICE) so it survives logout/reboot, preventing IIS 502.
- To manage the correct PM2 instance, we set `PM2_HOME` to `C:\ProgramData\pm2\home` before PM2 commands.

### 15.2 Detailed story (what broke + why + what fixed it)

**Why logout used to cause IIS 502**

- PM2 (and the Node process) were initially tied to the interactive user session.
- When the user logged out or RDP ended, the process stopped → IIS could not reach Node → 502 Bad Gateway.

**What fixed it**

- We reconfigured PM2 to run as a Windows service account (**LOCAL SERVICE**) using a shared PM2 home under ProgramData.
- We verified the running process user by checking the PM2 PID and inspecting it with `Get-Process -IncludeUserName`.

**Why "PDF open/download" failed in PM2 but worked in dev**

- `npm run dev` runs as your user, so it can write to folders you have permission for.
- PM2 runs as a service account, so it needs explicit NTFS permissions to write to folders like `public/temp`.
- The fix was granting Modify permissions on that folder to the service account used by the Node process.

**Key takeaway:**

Development success does not always guarantee production success on Windows servers, because production runs under a different account and different permissions. Always validate with a production build and a service-managed process.

---

## Document End

This comprehensive guide serves as the complete reference for the eCAP Portal's Nuxt2 to Nuxt3 migration. For questions or clarifications, contact the development team or refer to the inline code documentation.

**Last Updated:** December 2025  
**Maintained by:** Shivam Gupta, August Mack Environmental
