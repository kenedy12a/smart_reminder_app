# Smart Remind — Master Specification

**Document Version:** 1.0.0  
**Status:** Approved for Development  
**Last Updated:** July 5, 2026  
**Owner:** Product & Engineering  
**Classification:** Internal — Single Source of Truth

---

## Document Control

| Field | Value |
|-------|-------|
| Product Name | Smart Remind |
| Platform | iOS & Android (React Native / Expo) |
| Target Markets | Global (primary: East Africa, Francophone Africa, English-speaking markets) |
| Supported Languages | English, Kinyarwanda, French |
| Document Purpose | Authoritative reference for design, development, testing, deployment, and AI implementation |

### Assumptions (Industry-Standard Defaults)

| # | Assumption | Rationale |
|---|------------|-----------|
| A1 | Primary currency is user-configurable; default inferred from device locale | Global scale requirement |
| A2 | One user account maps to one logical workspace; family/business debts use **Categories** and **Tags**, not multi-tenant org accounts in MVP | Simplifies MVP; V2 adds shared workspaces |
| A3 | WhatsApp integration uses deep links (`wa.me`) with pre-filled reminder text — no paid Business API | Per requirement |
| A4 | AI runs as hybrid: on-device heuristics offline + cloud ML online | Offline-first + intelligence |
| A5 | Attachments stored in Supabase Storage with local SQLite metadata and encrypted cache | Scalable, cost-effective |
| A6 | Debt direction modeled as **Receivable** (owed to user) and **Payable** (user owes) | Clear financial semantics |
| A7 | Minimum supported OS: iOS 15+, Android 8+ (API 26+) | Expo SDK compatibility |
| A8 | GDPR-style data rights supported from V1 (export, delete account) | International compliance baseline |
| A9 | Kinyarwanda uses formal register (Ikinyarwanda cy'ubuzima bwa buri munsi) for UI strings | Professional localization |
| A10 | No in-app lending or money movement — tracking and reminders only (not a regulated lender) | Regulatory scope control |

---

## Table of Contents

1. [Phase 1 — Product Requirements Document (PRD)](#phase-1--product-requirements-document-prd)
2. [Phase 2 — User Personas, Stories & Journeys](#phase-2--user-personas-stories--journeys)
3. [Phase 3 — Functional & Non-Functional Requirements](#phase-3--functional--non-functional-requirements)
4. [Phase 4 — Prioritization & Roadmap](#phase-4--prioritization--roadmap)
5. [Phase 5 — Information Architecture](#phase-5--information-architecture)
6. [Phase 6 — User Flows](#phase-6--user-flows)
7. [Phase 7 — Screen Inventory](#phase-7--screen-inventory)
8. [Phase 8 — UI/UX Specifications](#phase-8--uiux-specifications)
9. [Phase 9 — Design System](#phase-9--design-system)
10. [Phase 10 — Technical Recommendations](#phase-10--technical-recommendations)
11. [Phase 11 — Scalability Strategy](#phase-11--scalability-strategy)
12. [Phase 12 — Risk Analysis](#phase-12--risk-analysis)
13. [Appendices](#appendices)

---

# Phase 1 — Product Requirements Document (PRD)

## 1.1 Executive Summary

**Smart Remind** is an AI-powered, offline-first debt management mobile application that helps individuals, families, students, freelancers, and small business owners track money owed to them and money they owe others. The product combines premium fintech UX with intelligent reminders, debt scoring, behavioral analytics, and multilingual support (English, Kinyarwanda, French).

**Problem Statement:** Informal debt tracking via notebooks, SMS threads, and memory leads to lost revenue, damaged relationships, cash flow blind spots, and no actionable insight into payer behavior.

**Solution:** A secure, beautiful mobile app that centralizes all debt relationships, works without connectivity, syncs when online, and uses AI to predict risk and optimize reminder timing.

## 1.2 Goals & Success Metrics

### Business Goals

| Goal | KPI | Target (12 months post-launch) |
|------|-----|--------------------------------|
| User acquisition | Monthly Active Users (MAU) | 50,000 |
| Engagement | WAU/MAU ratio | ≥ 45% |
| Retention | D30 retention | ≥ 35% |
| Monetization readiness | Premium conversion (V2) | ≥ 4% |
| Quality | App Store rating | ≥ 4.5 |

### Product Goals

| Goal | Measure |
|------|---------|
| Reduce forgotten debts | % debts with reminder set within 24h of creation ≥ 80% |
| Improve collection awareness | % users viewing weekly report ≥ 60% |
| Offline reliability | Core CRUD success rate offline = 100% |
| Sync reliability | Sync conflict resolution without data loss = 100% |
| AI utility | % users acting on AI reminder suggestions ≥ 25% |

## 1.3 Scope

### In Scope (MVP → V1)

- User authentication (email/password, JWT, password reset)
- Debt CRUD (Cash, Product, Service)
- Person-centric debt grouping
- Partial/full payments and payment history
- Activity timeline per debt and per person
- Search with advanced filters
- Local + push notifications
- Calendar views
- Reports (daily/weekly/monthly/yearly)
- Debt scoring (0–100)
- AI insights (risk, predictions, recommendations)
- Offline-first with cloud sync
- Security (PIN, pattern, biometrics, encryption)
- Communication shortcuts (call, SMS, email, WhatsApp deep link)
- Attachments (image, PDF, voice, receipt)
- i18n: EN, RW, FR

### Out of Scope (MVP)

- Payment processing / escrow / wallets
- Multi-user shared business accounts (V2)
- WhatsApp Business API automation
- Web dashboard (V3 candidate)
- Credit bureau integration
- Tax filing automation

## 1.4 Stakeholders

| Stakeholder | Interest |
|-------------|----------|
| End Users | Simple debt tracking, reminders, insights |
| Product | Market fit, retention, premium path |
| Engineering | Maintainable architecture, offline sync |
| Security/Compliance | Data protection, encryption, audit |
| Support | Low ticket volume via intuitive UX |
| Investors/Leadership | Scalable fintech-adjacent product |

## 1.5 User Needs Summary

| Need | Feature Response |
|------|------------------|
| "Who owes me and how much?" | Dashboard, person list, net position |
| "Don't let me forget" | Smart reminders, calendar, push |
| "I need this offline" | SQLite local DB, queued sync |
| "Is this person reliable?" | Debt score, AI risk flags |
| "Show me trends" | Reports, analytics, AI explanations |
| "Keep it private" | App lock, encryption |
| "Use my language" | EN / RW / FR |

## 1.6 Competitive Positioning

| Dimension | Smart Remind Position |
|-----------|----------------------|
| Offline | Best-in-class offline-first |
| AI | Behavioral scoring + reminder optimization |
| UX | Premium fintech aesthetic |
| Markets | Strong RW/FR localization |
| Price | Freemium-ready architecture |

## 1.7 Release Strategy

| Release | Timeline | Focus |
|---------|----------|-------|
| MVP | Months 1–3 | Core debt tracking, offline, auth, sync, basic reminders |
| V1.0 | Months 4–5 | AI scoring, full reports, calendar, attachments |
| V1.5 | Month 6 | Polish, performance, expanded i18n QA |
| V2.0 | Months 7–10 | Shared workspaces, premium tier, advanced AI |
| V3.0 | Months 11–14 | Web companion, integrations, enterprise features |

---

# Phase 2 — User Personas, Stories & Journeys

## 2.1 User Personas

### Persona 1: Jean-Pierre — Small Shop Owner

| Attribute | Detail |
|-----------|--------|
| Age | 38 |
| Location | Kigali, Rwanda |
| Languages | Kinyarwanda, French |
| Tech | Android, moderate literacy |
| Pain | Customers buy on credit; notebook is messy |
| Goals | Track who owes what, send polite reminders, see monthly collections |
| Behaviors | Checks phone between customers; prefers quick entry |
| Success | Fewer unpaid balances, clear weekly summary |

### Persona 2: Amina — University Student

| Attribute | Detail |
|-----------|--------|
| Age | 21 |
| Location | Nairobi (studying), family in Rwanda |
| Languages | English, Kinyarwanda |
| Tech | iPhone, high literacy |
| Pain | Friends borrow small amounts; awkward to ask back |
| Goals | Track personal lends/borrows, set reminders before rent due |
| Behaviors | Uses apps daily, values clean UI |
| Success | Recovers money without social friction |

### Persona 3: Marc — Freelance Designer

| Attribute | Detail |
|-----------|--------|
| Age | 29 |
| Location | Brussels |
| Languages | French, English |
| Tech | iOS + Android |
| Pain | Clients delay service payments |
| Goals | Service debt tracking, payment history, professional reminders |
| Behaviors | Attaches invoices/screenshots |
| Success | Improved cash flow, AI flags risky clients |

### Persona 4: Grace — Family Treasurer

| Attribute | Detail |
|-----------|--------|
| Age | 45 |
| Location | Kampala |
| Languages | English |
| Tech | Android |
| Pain | Family contributions and loans untracked |
| Goals | Category = Family, tags for events, shared visibility (V2) |
| Behaviors | Monthly reconciliation |
| Success | Transparent family finance picture |

### Persona 5: David — Micro-Enterprise Owner

| Attribute | Detail |
|-----------|--------|
| Age | 42 |
| Location | Lagos |
| Languages | English |
| Tech | Android, intermittent connectivity |
| Pain | Business credit sales, offline markets |
| Goals | Product debts with quantity, business reports |
| Behaviors | Heavy offline use, syncs at home Wi-Fi |
| Success | Reliable offline logs, top debtors list |

## 2.2 User Stories (Epic Format)

### Epic E1: Authentication & Account

| ID | Story | Priority |
|----|-------|----------|
| US-001 | As a new user, I want to register with email and password so I can secure my data in the cloud. | P0 |
| US-002 | As a user, I want to reset my password via email so I can recover access. | P0 |
| US-003 | As a user, I want to stay logged in with JWT so I don't re-enter credentials constantly. | P0 |
| US-004 | As a security-conscious user, I want PIN/pattern/biometric lock so others can't see my debts. | P0 |

### Epic E2: Debt Management

| ID | Story | Priority |
|----|-------|----------|
| US-010 | As a user, I want to create a cash debt with person name, amount, due date so I can track it. | P0 |
| US-011 | As a shop owner, I want product debts with quantity so I track goods sold on credit. | P0 |
| US-012 | As a freelancer, I want service debts so I track unpaid invoices. | P0 |
| US-013 | As a user, I want multiple debts per person so I reflect real relationships. | P0 |
| US-014 | As a user, I want to record partial payments so balances stay accurate. | P0 |
| US-015 | As a user, I want full payment closure so debts are marked settled. | P0 |
| US-016 | As a user, I want optional phone, notes, tags, location, attachments on debts. | P1 |

### Epic E3: People & Organization

| ID | Story | Priority |
|----|-------|----------|
| US-020 | As a user, I want a person profile aggregating all their debts. | P0 |
| US-021 | As a user, I want categories (Personal, Family, Business) to organize debts. | P0 |
| US-022 | As a user, I want tags for flexible filtering. | P1 |

### Epic E4: Search & Filters

| ID | Story | Priority |
|----|-------|----------|
| US-030 | As a user, I want to search by name, phone, notes, tags, type, category. | P0 |
| US-031 | As a user, I want advanced filters (status, date range, amount, score). | P1 |

### Epic E5: Reminders & Notifications

| ID | Story | Priority |
|----|-------|----------|
| US-040 | As a user, I want due-today and overdue notifications. | P0 |
| US-041 | As a user, I want upcoming due date reminders. | P0 |
| US-042 | As a user, I want weekly summary notifications. | P1 |
| US-043 | As a user, I want AI-suggested reminder timing. | P1 |

### Epic E6: Communication

| ID | Story | Priority |
|----|-------|----------|
| US-050 | As a user, I want one-tap call/SMS/email from a person's profile. | P0 |
| US-051 | As a user, I want WhatsApp deep link with pre-filled reminder message. | P0 |

### Epic E7: AI & Scoring

| ID | Story | Priority |
|----|-------|----------|
| US-060 | As a user, I want a 0–100 debt score per person. | P1 |
| US-061 | As a user, I want risky debtor identification. | P1 |
| US-062 | As a user, I want repayment probability predictions. | P1 |
| US-063 | As a user, I want plain-language trend explanations. | P1 |

### Epic E8: Reports & Analytics

| ID | Story | Priority |
|----|-------|----------|
| US-070 | As a user, I want daily/weekly/monthly/yearly reports. | P1 |
| US-071 | As a user, I want net position, best/worst payer, top debtors. | P1 |
| US-072 | As a user, I want average repayment time and trends. | P1 |

### Epic E9: Calendar

| ID | Story | Priority |
|----|-------|----------|
| US-080 | As a user, I want calendar view of due dates, reminders, payments. | P1 |

### Epic E10: Offline & Sync

| ID | Story | Priority |
|----|-------|----------|
| US-090 | As a user, I want full debt CRUD offline. | P0 |
| US-091 | As a user, I want automatic sync when online. | P0 |
| US-092 | As a user, I want backup and restore. | P1 |

## 2.3 User Journeys

### Journey J1: First-Time User Onboarding

```
Discover App → Download → Splash → Language Select → Onboarding Carousel (3 slides)
→ Register (email/password) → Optional App Lock Setup → Permission Prompts (notifications)
→ Empty State Dashboard → Guided "Add First Debt" → Success → Dashboard populated
```

**Emotions:** Curious → Hopeful → Confident  
**Touchpoints:** App Store, onboarding, first debt form  
**Success Criteria:** First debt created within 5 minutes

### Journey J2: Daily Shop Owner Check-In

```
Morning Push (Due Today) → Open App → Dashboard glance → Tap overdue person
→ View debt timeline → Tap WhatsApp Reminder → Send message → Record partial payment
→ Score updates → Sync badge clears
```

### Journey J3: Offline Market Day

```
No network → Create 15 product debts → Search/filter locally → Set reminders
→ Evening Wi-Fi → Auto sync → Cloud backup → Weekly summary scheduled
```

### Journey J4: Month-End Financial Review

```
Reports Tab → Monthly view → Total Collected/Borrowed/Net → AI insight card
→ Tap "Worst Payer" → Person profile → Debt score explanation → Adjust reminder strategy
```

### Journey J5: Password Recovery

```
Login → Forgot Password → Email entry → Reset link → New password → JWT reissued → Home
```

---

# Phase 3 — Functional & Non-Functional Requirements

## 3.1 Functional Requirements

### FR-AUTH

| ID | Requirement |
|----|-------------|
| FR-AUTH-01 | System shall allow registration with valid email and password (min 8 chars, 1 upper, 1 lower, 1 digit). |
| FR-AUTH-02 | System shall authenticate via JWT (access + refresh tokens). |
| FR-AUTH-03 | System shall send password reset email with time-limited token (1 hour). |
| FR-AUTH-04 | System shall invalidate refresh tokens on password change. |
| FR-AUTH-05 | System shall support optional app lock: PIN (4–6 digits), pattern (3×3), biometrics. |

### FR-DEBT

| ID | Requirement |
|----|-------------|
| FR-DEBT-01 | System shall support debt types: Cash, Product, Service. |
| FR-DEBT-02 | System shall require: Person Name, Debt Type, Amount or Quantity, Due Date, Direction (Receivable/Payable). |
| FR-DEBT-03 | System shall support optional: Phone, Notes, Attachments, Tags, Reminder Dates, Location, Category. |
| FR-DEBT-04 | System shall allow multiple debts per person. |
| FR-DEBT-05 | System shall compute outstanding balance = original amount − sum(payments). |
| FR-DEBT-06 | System shall support partial and full payments with immutable payment history. |
| FR-DEBT-07 | System shall maintain activity timeline (created, edited, payment, reminder sent, status change). |
| FR-DEBT-08 | System shall soft-delete debts with 30-day recovery window. |

### FR-PERSON

| ID | Requirement |
|----|-------------|
| FR-PERS-01 | System shall auto-create or link person records by normalized name + optional phone. |
| FR-PERS-02 | System shall aggregate debts, total owed, total owing, score per person. |
| FR-PERS-03 | System shall expose communication actions from person detail. |

### FR-SEARCH

| ID | Requirement |
|----|-------------|
| FR-SRCH-01 | System shall provide full-text search across name, phone, notes, tags. |
| FR-SRCH-02 | System shall filter by debt type, category, status, date range, amount range, score band. |
| FR-SRCH-03 | Search shall work fully offline against local SQLite. |

### FR-NOTIF

| ID | Requirement |
|----|-------------|
| FR-NOTIF-01 | System shall schedule local notifications for custom reminder dates. |
| FR-NOTIF-02 | System shall send push notifications for due today, upcoming, overdue, weekly summary. |
| FR-NOTIF-03 | User shall configure notification preferences per type. |

### FR-AI

| ID | Requirement |
|----|-------------|
| FR-AI-01 | System shall compute debt score 0–100 per person from defined factors. |
| FR-AI-02 | System shall classify scores: Excellent (80–100), Good (60–79), Average (40–59), Risky (0–39). |
| FR-AI-03 | System shall predict repayment probability (0–100%). |
| FR-AI-04 | System shall suggest optimal reminder timing based on historical response patterns. |
| FR-AI-05 | System shall generate natural-language insight summaries for reports. |
| FR-AI-06 | Offline: rule-based scoring; Online: enhanced ML models. |

### FR-REPORT

| ID | Requirement |
|----|-------------|
| FR-RPT-01 | System shall generate Daily, Weekly, Monthly, Yearly reports. |
| FR-RPT-02 | Reports shall include: Total Collected, Total Borrowed, Net Position, Best/Worst Payer, Top Debtors, Avg Repayment Time, Trends. |
| FR-RPT-03 | Reports shall be viewable and exportable as PDF (V1). |

### FR-SYNC

| ID | Requirement |
|----|-------------|
| FR-SYNC-01 | All mutations shall write to SQLite first with `sync_status=pending`. |
| FR-SYNC-02 | Background sync shall push pending changes to Supabase PostgreSQL. |
| FR-SYNC-03 | Conflict resolution: last-write-wins with vector clock tie-breaker; payments merged never deleted. |
| FR-SYNC-04 | Backup shall export encrypted JSON snapshot to cloud. |

### FR-ATTACH

| ID | Requirement |
|----|-------------|
| FR-ATT-01 | Support image, PDF, voice note attachments per debt. |
| FR-ATT-02 | Max file size 10 MB per attachment; max 5 per debt. |
| FR-ATT-03 | Attachments queue upload when online. |

### FR-I18N

| ID | Requirement |
|----|-------------|
| FR-I18N-01 | All UI strings externalized in EN, RW, FR. |
| FR-I18N-02 | Dates and currency formatted per locale. |
| FR-I18N-03 | RTL not required for V1 languages. |

## 3.2 Non-Functional Requirements

### Performance

| ID | Requirement |
|----|-------------|
| NFR-PERF-01 | App cold start ≤ 2.5s on mid-range Android. |
| NFR-PERF-02 | Debt list scroll 60fps with 1,000 records. |
| NFR-PERF-03 | Search results ≤ 300ms local. |
| NFR-PERF-04 | Sync batch ≤ 5s for 100 pending changes on 4G. |

### Security

| ID | Requirement |
|----|-------------|
| NFR-SEC-01 | Data at rest: SQLCipher or Expo SecureStore for keys; AES-256 local encryption. |
| NFR-SEC-02 | Data in transit: TLS 1.2+. |
| NFR-SEC-03 | JWT access token TTL 15 min; refresh 7 days. |
| NFR-SEC-04 | Brute-force protection: 5 failed PIN attempts → 30s lockout. |
| NFR-SEC-05 | No PII in push notification body (use generic text). |
| NFR-SEC-06 | OWASP Mobile Top 10 compliance target. |

### Reliability

| ID | Requirement |
|----|-------------|
| NFR-REL-01 | Offline CRUD availability 99.99% (local). |
| NFR-REL-02 | Sync success rate ≥ 99% with retry (exponential backoff). |
| NFR-REL-03 | Zero data loss on app crash (SQLite transactions). |

### Scalability

| ID | Requirement |
|----|-------------|
| NFR-SCL-01 | Backend stateless; horizontal scale via container orchestration. |
| NFR-SCL-02 | Support 100K MAU on initial infra budget. |
| NFR-SCL-03 | Supabase connection pooling via PgBouncer. |

### Usability

| ID | Requirement |
|----|-------------|
| NFR-UX-01 | Core task (add debt) ≤ 4 taps from dashboard. |
| NFR-UX-02 | WCAG 2.1 AA contrast for text. |
| NFR-UX-03 | Touch targets ≥ 44×44pt. |

### Maintainability

| ID | Requirement |
|----|-------------|
| NFR-MNT-01 | TypeScript strict mode; 80% unit test coverage on business logic. |
| NFR-MNT-02 | API versioning `/api/v1`. |
| NFR-MNT-03 | Structured logging (JSON) with correlation IDs. |

## 3.3 Business Rules

### BR-DEBT-TYPES

| Type | Amount Field | Additional Fields |
|------|--------------|-------------------|
| Cash | Currency amount (required) | — |
| Product | Quantity (required) + unit price → total | Product name, unit |
| Service | Currency amount (required) | Service description |

### BR-PAYMENT

| Rule | Description |
|------|-------------|
| BR-PAY-01 | Payment amount must be > 0 and ≤ outstanding balance. |
| BR-PAY-02 | Partial payments reduce outstanding; debt status = `partial`. |
| BR-PAY-03 | When outstanding = 0, status = `settled`; due reminders cancelled. |
| BR-PAY-04 | Payments cannot be deleted; only reversed via adjustment entry (audit trail). |

### BR-SCORING

| Factor | Weight | Logic |
|--------|--------|-------|
| Repayment consistency | 30% | % of debts settled on/before due date |
| Late payments | 25% | Inverse of avg days late |
| Outstanding balances | 20% | Ratio settled vs open |
| Debt age | 15% | Penalty for debts > 90 days open |
| Payment history depth | 10% | More completed cycles = higher confidence |

**Formula (simplified):**  
`Score = clamp(0, 100, Σ(factor_weight × normalized_factor_value))`

### BR-REMINDER

| Rule | Description |
|------|-------------|
| BR-REM-01 | Default reminder: 1 day before due, day of due, 3 days after overdue. |
| BR-REM-02 | Max 10 custom reminder dates per debt. |
| BR-REM-03 | Quiet hours: 22:00–07:00 local (user configurable). |

### BR-SYNC

| Rule | Description |
|------|-------------|
| BR-SYNC-01 | `updated_at` + `device_id` determine conflict winner. |
| BR-SYNC-02 | Payments from both devices merged by `payment_id`. |
| BR-SYNC-03 | Deleted records tombstoned, not hard-deleted until sync confirmed. |

### BR-CATEGORY

| Category | Use |
|----------|-----|
| Personal | Default individual debts |
| Family | Household-related |
| Business | Commercial credit |

---

# Phase 4 — Prioritization & Roadmap

## 4.1 MoSCoW Prioritization

| Must Have (MVP) | Should Have (V1) | Could Have (V1.5) | Won't Have (Now) |
|-----------------|------------------|-------------------|------------------|
| Auth, JWT | AI scoring | PDF export polish | Payment processing |
| Debt CRUD all types | Full reports | Widget (home screen) | WhatsApp API |
| Payments partial/full | Calendar | Voice note transcription | Web app |
| Person grouping | Attachments | Dark mode auto-schedule | Credit bureau |
| Offline SQLite | Push notifications | | Multi-org B2B |
| Basic search | Advanced filters | | |
| Local notifications | WhatsApp deep link | | |
| App lock | Weekly summary | | |
| Cloud sync | AI insights | | |
| EN + RW + FR | Backup/restore | | |

## 4.2 MVP Definition (Months 1–3)

**Goal:** Ship usable offline debt tracker with sync and basic reminders.

**Included:**
- Onboarding, auth, app lock
- Create/edit/delete debts (all 3 types)
- Payments and history
- Person list and detail
- Dashboard (net position, overdue count)
- Local notifications (due/overdue)
- Basic search (name, phone)
- SQLite + sync to Supabase
- English + Kinyarwanda

**Excluded from MVP:**
- AI scoring, advanced reports, calendar, attachments, French, push (can be fast-follow)

**MVP Exit Criteria:**
- 50 beta users complete 100 debts without critical bugs
- Offline→online sync pass rate 99%+
- Crash-free sessions ≥ 99.5%

## 4.3 Version 2 (Months 7–10)

- AI debt scoring and predictions
- Full analytics suite
- Calendar integration
- Attachments (all types)
- Push notifications + weekly summaries
- French localization complete
- Premium tier: unlimited attachments, advanced AI, shared family workspace (2–5 members)
- Export PDF/CSV

## 4.4 Version 3 (Months 11–14)

- Web dashboard (read-only + reports)
- Business multi-user workspaces with roles
- API for accounting tool integrations
- Recurring debt templates
- Custom report builder
- Apple Watch / Wear OS glance (debt count)
- Enterprise SSO (SAML) for business tier

## 4.5 Roadmap Timeline

```mermaid
gantt
    title Smart Remind Product Roadmap
    dateFormat YYYY-MM
    section Foundation
    MVP Development           :2026-07, 3M
    Beta & Hardening          :2026-10, 1M
    section Growth
    V1.0 Public Launch        :2026-11, 1M
    V1.5 Polish               :2026-12, 1M
    section Intelligence
    V2.0 AI & Premium         :2027-01, 4M
    section Expansion
    V3.0 Web & Enterprise     :2027-05, 4M
```

---

# Phase 5 — Information Architecture

## 5.1 Site Map (App Structure)

```
Smart Remind
├── Auth Stack (unauthenticated)
│   ├── Splash
│   ├── Onboarding
│   ├── Login
│   ├── Register
│   ├── Forgot Password
│   └── Reset Password
├── App Lock (overlay)
│   ├── PIN Entry
│   ├── Pattern Entry
│   └── Biometric Prompt
└── Main Tab Navigator
    ├── Home (Dashboard)
    │   ├── Net Position Card
    │   ├── Quick Actions
    │   ├── Overdue Strip
    │   ├── Due Today
    │   └── AI Insight Card
    ├── Debts
    │   ├── All Debts List
    │   ├── Receivables Filter
    │   ├── Payables Filter
    │   ├── Debt Detail
    │   ├── Add/Edit Debt
    │   ├── Record Payment
    │   └── Activity Timeline
    ├── People
    │   ├── People List
    │   ├── Person Profile
    │   │   ├── Debt Score Badge
    │   │   ├── Debt List (per person)
    │   │   └── Communication Bar
    │   └── Add/Edit Person
    ├── Calendar
    │   ├── Month View
    │   ├── Day Detail
    │   └── Event Types Legend
    ├── Reports
    │   ├── Period Selector (D/W/M/Y)
    │   ├── Summary Metrics
    │   ├── Charts
    │   ├── Leaderboards (Best/Worst/Top)
    │   └── AI Narrative
    └── More (Settings Hub)
        ├── Search (Global)
        ├── Notifications Settings
        ├── Security (PIN/Pattern/Bio)
        ├── Language
        ├── Currency
        ├── Backup & Restore
        ├── Sync Status
        ├── About / Legal
        └── Account (Logout, Delete)
```

## 5.2 Content Hierarchy

| Level | Entity | Parent | Children |
|-------|--------|--------|----------|
| L1 | User | — | People, Debts, Settings |
| L2 | Person | User | Debts[], Score, Contact |
| L3 | Debt | Person | Payments[], Activities[], Attachments[], Reminders[] |
| L4 | Payment | Debt | — |
| L4 | Activity | Debt/Person | — |

## 5.3 Navigation Model

| Pattern | Usage |
|---------|-------|
| Bottom Tabs (5) | Primary: Home, Debts, People, Calendar, Reports |
| FAB | Global "Add Debt" on Debts & People tabs |
| Stack | Detail screens push on stack |
| Modal | Payment entry, filters, attachment picker |
| Drawer | Not used in V1 (More tab instead) |

## 5.4 Data Labels & Taxonomy

### Debt Status
`open` | `partial` | `settled` | `overdue` | `cancelled`

### Debt Direction
`receivable` (they owe me) | `payable` (I owe them)

### Activity Types
`created` | `updated` | `payment` | `reminder_sent` | `status_changed` | `attachment_added` | `note_added`

### Tag Examples (user-defined)
`urgent`, `family-event`, `inventory`, `client-x`, `school`

## 5.5 Search IA

```
Global Search
├── Query Input (instant)
├── Recent Searches
├── Suggested Filters (chips)
├── Results Tabs
│   ├── All
│   ├── People
│   └── Debts
└── Advanced Filter Sheet
    ├── Type, Category, Status
    ├── Amount Range
    ├── Date Range
    └── Score Band
```

---

# Phase 6 — User Flows

## 6.1 Registration & Onboarding

```mermaid
flowchart TD
    A[App Launch] --> B{First Launch?}
    B -->|Yes| C[Language Select]
    B -->|No| D{Authenticated?}
    C --> E[Onboarding Slides x3]
    E --> F[Register Screen]
    F --> G{Valid Input?}
    G -->|No| F
    G -->|Yes| H[API Create Account]
    H --> I{Success?}
    I -->|No| J[Show Error]
    J --> F
    I -->|Yes| K[Store JWT Securely]
    K --> L[App Lock Setup Optional]
    L --> M[Notification Permission]
    M --> N[Dashboard Empty State]
    D -->|Yes| O{App Lock Enabled?}
    D -->|No| P[Login Screen]
    O -->|Yes| Q[Unlock]
    O -->|No| N
    Q --> N
    P --> R[Login API]
    R --> D
```

## 6.2 Create Debt Flow

```mermaid
flowchart TD
    A[Tap Add Debt] --> B[Select Direction: Owe Me / I Owe]
    B --> C[Enter Person Name]
    C --> D{Existing Person?}
    D -->|Yes| E[Auto-link + show phone if stored]
    D -->|No| F[Optional Phone]
    E --> G[Select Debt Type]
    F --> G
    G --> H{Type?}
    H -->|Cash| I[Amount + Currency]
    H -->|Product| J[Product Name, Qty, Unit Price]
    H -->|Service| K[Service Desc + Amount]
    I --> L[Due Date Picker]
    J --> L
    K --> L
    L --> M[Optional: Notes, Tags, Location, Reminders, Category]
    M --> N[Save to SQLite]
    N --> O[Schedule Local Notifications]
    O --> P{Online?}
    P -->|Yes| Q[Queue Sync]
    P -->|No| R[Mark Pending Sync]
    Q --> S[Debt Detail Screen]
    R --> S
```

## 6.3 Record Payment Flow

```mermaid
flowchart TD
    A[Debt Detail] --> B[Tap Record Payment]
    B --> C[Enter Amount]
    C --> D{Valid?}
    D -->|No| E[Inline Error]
    E --> C
    D -->|Yes| F[Optional Note + Date]
    F --> G[Save Payment Locally]
    G --> H[Update Outstanding Balance]
    H --> I{Balance = 0?}
    I -->|Yes| J[Status = Settled, Cancel Reminders]
    I -->|No| K[Status = Partial]
    J --> L[Activity Log Entry]
    K --> L
    L --> M[Recalculate Person Score]
    M --> N[Sync Queue]
```

## 6.4 Reminder & Communication Flow

```mermaid
flowchart TD
    A[Person Profile] --> B[Tap Remind]
    B --> C{Channel?}
    C -->|Call| D[Native Dialer intent]
    C -->|SMS| E[SMS intent with template]
    C -->|Email| F[Email intent]
    C -->|WhatsApp| G[Build wa.me URL with encoded message]
    G --> H[Open WhatsApp if installed]
    H --> I[Log reminder_sent activity]
    D --> I
    E --> I
    F --> I
```

**WhatsApp Message Template (localized):**
> Hi {name}, friendly reminder about {amount} due on {date}. — Sent via Smart Remind

## 6.5 Offline Sync Flow

```mermaid
flowchart TD
    A[Local Mutation] --> B[SQLite Transaction]
    B --> C[sync_status = pending]
    C --> D{Network Available?}
    D -->|No| E[Show Offline Badge]
    D -->|Yes| F[Sync Worker Triggered]
    F --> G[Batch Push Changes]
    G --> H{Conflict?}
    H -->|No| I[sync_status = synced]
    H -->|Yes| J[Conflict Resolver]
    J --> K[Merge Payments]
    K --> L[Notify if manual review needed]
    I --> M[Pull Server Changes]
    M --> N[Update Local DB]
```

## 6.6 AI Insight Generation Flow

```mermaid
flowchart TD
    A[Report Open / Scheduled Job] --> B{Online?}
    B -->|No| C[Rule-Based Scoring Engine]
    B -->|Yes| D[Aggregate Person Metrics]
    C --> E[Generate Score 0-100]
    D --> F[ML Inference API]
    F --> E
    E --> G[Classify Tier]
    G --> H[NLG Summary Template + LLM enhance]
    H --> I[Display Insight Cards]
```

## 6.7 App Lock Flow

```mermaid
flowchart TD
    A[App Backgrounded > 30s] --> B{Lock Enabled?}
    B -->|No| C[Resume Normal]
    B -->|Yes| D[Show Lock Screen]
    D --> E{Method?}
    E -->|PIN| F[PIN Pad]
    E -->|Pattern| G[Pattern Grid]
    E -->|Biometric| H[Face/Touch ID]
    F --> I{Valid?}
    G --> I
    H --> I
    I -->|Yes| C
    I -->|No| J[Increment Fail Count]
    J --> K{>= 5 fails?}
    K -->|Yes| L[30s Lockout]
    K -->|No| D
```

---

# Phase 7 — Screen Inventory

## 7.1 Complete Screen List

| ID | Screen | Stack/Tab | MVP | V1 | V2 |
|----|--------|-----------|-----|----|----|
| SCR-001 | Splash | Auth | ✓ | ✓ | ✓ |
| SCR-002 | Language Selection | Auth | ✓ | ✓ | ✓ |
| SCR-003 | Onboarding Carousel | Auth | ✓ | ✓ | ✓ |
| SCR-004 | Login | Auth | ✓ | ✓ | ✓ |
| SCR-005 | Register | Auth | ✓ | ✓ | ✓ |
| SCR-006 | Forgot Password | Auth | ✓ | ✓ | ✓ |
| SCR-007 | Reset Password (deep link) | Auth | ✓ | ✓ | ✓ |
| SCR-008 | App Lock — PIN | Lock | ✓ | ✓ | ✓ |
| SCR-009 | App Lock — Pattern | Lock | ✓ | ✓ | ✓ |
| SCR-010 | App Lock Setup | Settings | ✓ | ✓ | ✓ |
| SCR-011 | Dashboard (Home) | Tab | ✓ | ✓ | ✓ |
| SCR-012 | All Debts List | Tab | ✓ | ✓ | ✓ |
| SCR-013 | Debt Detail | Stack | ✓ | ✓ | ✓ |
| SCR-014 | Add Debt | Modal | ✓ | ✓ | ✓ |
| SCR-015 | Edit Debt | Modal | ✓ | ✓ | ✓ |
| SCR-016 | Record Payment | Modal | ✓ | ✓ | ✓ |
| SCR-017 | Payment History | Stack | ✓ | ✓ | ✓ |
| SCR-018 | Activity Timeline | Stack | ✓ | ✓ | ✓ |
| SCR-019 | People List | Tab | ✓ | ✓ | ✓ |
| SCR-020 | Person Profile | Stack | ✓ | ✓ | ✓ |
| SCR-021 | Add/Edit Person | Modal | ✓ | ✓ | ✓ |
| SCR-022 | Global Search | Modal | ✓ | ✓ | ✓ |
| SCR-023 | Advanced Filters | Sheet | — | ✓ | ✓ |
| SCR-024 | Calendar Month | Tab | — | ✓ | ✓ |
| SCR-025 | Calendar Day Detail | Stack | — | ✓ | ✓ |
| SCR-026 | Reports Hub | Tab | — | ✓ | ✓ |
| SCR-027 | Report Detail (period) | Stack | — | ✓ | ✓ |
| SCR-028 | AI Insight Detail | Stack | — | ✓ | ✓ |
| SCR-029 | Attachment Viewer | Modal | — | ✓ | ✓ |
| SCR-030 | Attachment Picker | Sheet | — | ✓ | ✓ |
| SCR-031 | Settings Hub (More) | Tab | ✓ | ✓ | ✓ |
| SCR-032 | Notification Settings | Stack | ✓ | ✓ | ✓ |
| SCR-033 | Security Settings | Stack | ✓ | ✓ | ✓ |
| SCR-034 | Language Settings | Stack | ✓ | ✓ | ✓ |
| SCR-035 | Currency Settings | Stack | ✓ | ✓ | ✓ |
| SCR-036 | Backup & Restore | Stack | — | ✓ | ✓ |
| SCR-037 | Sync Status | Stack | ✓ | ✓ | ✓ |
| SCR-038 | Account Management | Stack | ✓ | ✓ | ✓ |
| SCR-039 | Delete Account Confirm | Modal | ✓ | ✓ | ✓ |
| SCR-040 | About & Legal | Stack | ✓ | ✓ | ✓ |
| SCR-041 | Empty States (various) | — | ✓ | ✓ | ✓ |
| SCR-042 | Error / Offline Banner | Component | ✓ | ✓ | ✓ |
| SCR-043 | Debt Score Explainer | Stack | — | ✓ | ✓ |
| SCR-044 | Premium Upsell | Modal | — | — | ✓ |
| SCR-045 | Family Workspace Invite | Stack | — | — | ✓ |

**Total Screens:** 45 (MVP core: 28)

## 7.2 Screen Wireframe Descriptions

### SCR-011 Dashboard

```
┌─────────────────────────────────┐
│ Smart Remind          [Search]  │
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │ NET POSITION                │ │
│ │ + RWF 125,000    ▲ 12%      │ │
│ │ Collected │ Owed │ Overdue   │ │
│ └─────────────────────────────┘ │
│ [+ Add Debt]  [View Reports]    │
├─────────────────────────────────┤
│ ⚠ OVERDUE (3)                   │
│ ┌──────┐ Jean · RWF 5,000 · 12d │
│ └──────┘                        │
├─────────────────────────────────┤
│ 📅 DUE TODAY (2)                │
├─────────────────────────────────┤
│ 🤖 AI Insight                   │
│ "Jean's score dropped — consider │
│  a reminder today."             │
└─────────────────────────────────┘
│ Home │Debts│People│Cal│Reports│More│
```

### SCR-013 Debt Detail

```
┌─────────────────────────────────┐
│ ← Debt Detail          [Edit]   │
├─────────────────────────────────┤
│ Jean Mukamana    [Receivable]   │
│ Cash · Personal                 │
│ ████████░░ 80% paid             │
│ Outstanding: RWF 10,000         │
│ Due: Jul 15, 2026  [OVERDUE]    │
├─────────────────────────────────┤
│ [Record Payment] [Remind ▾]     │
├─────────────────────────────────┤
│ Tabs: Timeline | Payments | Files│
│ • Payment RWF 5,000 — Jun 1     │
│ • Created — May 1               │
└─────────────────────────────────┘
```

### SCR-020 Person Profile

```
┌─────────────────────────────────┐
│ ← Jean Mukamana                 │
│ 📞 +250 7XX XXX XXX             │
│ Score: 72 Good [?]              │
│ [Call][SMS][Email][WhatsApp]    │
├─────────────────────────────────┤
│ Owes me: RWF 25,000 (3 debts)   │
├─────────────────────────────────┤
│ Debt A · Cash · Partial         │
│ Debt B · Product · Open         │
│ Debt C · Service · Settled      │
└─────────────────────────────────┘
```

---

# Phase 8 — UI/UX Specifications

## 8.1 UX Principles

| Principle | Application |
|-----------|-------------|
| Clarity over density | One primary metric per card; progressive disclosure for details |
| Trust through transparency | Always show outstanding balance, last updated, sync status |
| Speed | FAB for add debt; smart defaults (today+30 due date) |
| Forgiveness | Undo snackbar for delete (5s); soft delete |
| Accessibility | 44pt targets, screen reader labels, dynamic type |
| Cultural sensitivity | Polite reminder templates; no aggressive "debt shaming" copy |

## 8.2 Interaction Specifications

### Gestures

| Gesture | Context | Action |
|---------|---------|--------|
| Swipe left | Debt list item | Reveal: Remind, Pay, Delete |
| Swipe right | Debt list item | Mark as settled (confirm) |
| Pull down | Lists | Refresh + trigger sync |
| Long press | Person row | Multi-select (V2 bulk remind) |
| Pinch | Calendar | Month ↔ Week view (V2) |

### Feedback

| Event | Feedback |
|-------|----------|
| Save success | Haptic light + toast "Debt saved" |
| Payment recorded | Confetti micro-animation if fully settled |
| Sync complete | Subtle badge clear + toast |
| Error | Red inline field error + shake animation |
| Offline | Persistent amber banner top |

### Form Validation (Inline, on blur)

| Field | Rules |
|-------|-------|
| Person Name | Required, 2–100 chars |
| Amount | Required for Cash/Service, > 0, max 999,999,999 |
| Quantity | Required for Product, > 0 |
| Due Date | Required, not before year 2000 |
| Phone | Optional, E.164 format if provided |
| PIN | 4–6 digits, no sequential (1234) |

## 8.3 Key Screen UX Details

### Dashboard
- **Primary CTA:** Floating Action Button (extended on scroll up): "Add Debt"
- **Net Position:** Large typographic number; green if positive receivable-heavy, amber if payable-heavy
- **Overdue strip:** Horizontally scrollable cards, red left border
- **Empty state:** Illustration + "Track your first debt in 30 seconds" + CTA

### Debt List
- **Default sort:** Overdue first → due date asc → amount desc
- **Filters:** Chips: All | Owe Me | I Owe | Overdue | Settled
- **Card content:** Person avatar (initials), type icon, amount, due date, status pill

### Search
- **Debounce:** 200ms
- **Highlight:** Match substring in results
- **Zero results:** Suggest creating new debt with pre-filled name

### Reports
- **Period toggle:** Segmented control D | W | M | Y
- **Charts:** Line (trend), Donut (receivable vs payable), Bar (top debtors)
- **AI narrative:** Collapsible card at top, plain language, max 3 sentences

### Reminder UX
- Channel picker bottom sheet with icons
- WhatsApp disabled state if no phone number
- Preview message before launch

## 8.4 Accessibility

| Requirement | Implementation |
|-------------|----------------|
| Contrast | 4.5:1 body text, 3:1 large text |
| Screen reader | All icons have `accessibilityLabel` |
| Focus order | Logical top-to-bottom, left-to-right |
| Reduce motion | Respect system setting; disable confetti |
| Font scaling | Support up to 200% without layout break |

## 8.5 Localization UX

| Element | EN | RW | FR |
|---------|----|----|-----|
| App name | Smart Remind | Smart Remind | Smart Remind |
| Receivable label | Owes me | Anyishyura | Me doit |
| Payable label | I owe | Nishyura | Je dois |
| Score: Excellent | Excellent | Byiza cyane | Excellent |
| Reminder CTA | Send reminder | Ohereza ubutumwa | Envoyer un rappel |

- Date format: locale-aware (`Jul 5, 2026` / `5 juil. 2026`)
- Number format: thousand separators per locale
- Pluralization rules in i18n JSON

## 8.6 Error States

| Scenario | UX |
|----------|-----|
| No network (auth required) | Full-screen: "Internet required for sign in" |
| Sync failed | Banner + retry button; data safe locally |
| Session expired | Modal re-login; preserve navigation stack |
| Storage full | Block attachments; explain cleanup |
| Invalid reset token | Screen with link to request new |

## 8.7 Onboarding Content

| Slide | Headline | Body |
|-------|----------|------|
| 1 | Know who owes you | Track every debt in one secure place |
| 2 | Never miss a payment | Smart reminders keep relationships healthy |
| 3 | Insights that help | AI scores and reports improve your cash flow |

---

# Phase 9 — Design System

## 9.1 Brand Identity

| Element | Specification |
|---------|---------------|
| Brand personality | Trustworthy, modern, empowering, calm |
| Logo | Stylized "SR" monogram with checkmark negative space |
| App icon | Deep teal gradient background, white monogram |

## 9.2 Color Palette

### Light Theme (Primary)

| Token | Hex | Usage |
|-------|-----|-------|
| `primary-500` | #0D9488 | Primary buttons, active tab |
| `primary-600` | #0F766E | Pressed state |
| `primary-50` | #F0FDFA | Tinted backgrounds |
| `secondary-500` | #6366F1 | AI features, insights |
| `success-500` | #22C55E | Settled, positive net |
| `warning-500` | #F59E0B | Due soon |
| `error-500` | #EF4444 | Overdue |
| `neutral-900` | #111827 | Primary text |
| `neutral-600` | #4B5563 | Secondary text |
| `neutral-200` | #E5E7EB | Borders |
| `neutral-50` | #F9FAFB | Screen background |
| `surface` | #FFFFFF | Cards |

### Dark Theme

| Token | Hex |
|-------|-----|
| `neutral-900` | #0F172A (background) |
| `surface` | #1E293B |
| `primary-400` | #2DD4BF |
| Text primary | #F1F5F9 |

### Score Tier Colors

| Tier | Color |
|------|-------|
| Excellent | #22C55E |
| Good | #0D9488 |
| Average | #F59E0B |
| Risky | #EF4444 |

## 9.3 Typography

**Font Family:** Inter (bundled via Expo Google Fonts)

| Token | Size | Weight | Line Height | Use |
|-------|------|--------|-------------|-----|
| `display-lg` | 32 | 700 | 40 | Net position |
| `heading-lg` | 24 | 600 | 32 | Screen titles |
| `heading-md` | 20 | 600 | 28 | Section headers |
| `body-lg` | 16 | 400 | 24 | Body text |
| `body-md` | 14 | 400 | 20 | Secondary |
| `label-sm` | 12 | 500 | 16 | Chips, captions |
| `mono` | 14 | 500 | 20 | Amounts (tabular nums) |

## 9.4 Spacing & Layout

| Token | Value |
|-------|-------|
| `space-xs` | 4 |
| `space-sm` | 8 |
| `space-md` | 16 |
| `space-lg` | 24 |
| `space-xl` | 32 |
| Screen padding | 16 |
| Card padding | 16 |
| Card radius | 12 |
| Button radius | 8 |
| FAB size | 56 |

## 9.5 Elevation & Shadows

| Level | Shadow | Use |
|-------|--------|-----|
| 0 | none | Flat lists |
| 1 | 0 1 3 rgba(0,0,0,0.1) | Cards |
| 2 | 0 4 6 rgba(0,0,0,0.1) | FAB |
| 3 | 0 10 15 rgba(0,0,0,0.1) | Modals |

## 9.6 Component Library

### Buttons

| Variant | Style |
|---------|-------|
| Primary | `primary-500` fill, white text |
| Secondary | Outline `primary-500` |
| Ghost | Text only |
| Destructive | `error-500` fill |
| Disabled | 40% opacity |

### Inputs
- Outlined style, 48px height
- Floating label on focus
- Error state: red border + helper text

### Cards
- `DebtCard`, `PersonCard`, `InsightCard`, `MetricCard`
- Optional left accent border (status color)

### Status Pills

| Status | Background | Text |
|--------|------------|------|
| Open | primary-50 | primary-600 |
| Partial | warning-50 | warning-700 |
| Settled | success-50 | success-700 |
| Overdue | error-50 | error-700 |

### Score Badge
- Circular gauge 0–100 with tier color arc
- Center number + tier label below

### Navigation
- Bottom tab bar: 56px + safe area
- Active: primary icon + label; inactive: neutral-600

### Icons
- **Library:** Lucide React Native (consistent stroke 2px)
- **Debt type icons:** Cash = Banknote, Product = Package, Service = Wrench

## 9.7 Motion

| Animation | Duration | Easing |
|-----------|----------|--------|
| Screen transition | 300ms | ease-out |
| Modal slide up | 250ms | spring |
| List item enter | 200ms | fade + slide |
| Button press | 100ms | scale 0.97 |
| Score gauge fill | 600ms | ease-in-out |

## 9.8 Design Tokens Export

Tokens defined in `theme/tokens.ts` as TypeScript constants; consumed by styled-components or NativeWind.

```typescript
export const colors = {
  primary: { 50: '#F0FDFA', 500: '#0D9488', 600: '#0F766E' },
  // ...
};
```

---

# Phase 10 — Technical Recommendations

## 10.1 Architecture Overview

```mermaid
flowchart TB
    subgraph Mobile["Mobile App (Expo / RN)"]
        UI[React Native UI]
        State[Zustand + React Query]
        LocalDB[(SQLite / Drizzle ORM)]
        SyncEngine[Sync Engine]
        AIClient[AI Client]
        Notif[Expo Notifications]
        Secure[Expo SecureStore + Local Auth]
    end

    subgraph Backend["Node.js API"]
        API[Express.js REST API]
        AuthMW[JWT Auth Middleware]
        SyncSvc[Sync Service]
        AISvc[AI / Scoring Service]
        NotifSvc[Push Service - FCM/APNs]
    end

    subgraph Cloud["Supabase"]
        PG[(PostgreSQL)]
        Storage[Object Storage]
        Auth[Supabase Auth optional bridge]
    end

    UI --> State
    State --> LocalDB
    State --> SyncEngine
    SyncEngine <-->|HTTPS| SyncSvc
    API --> AuthMW
    AuthMW --> SyncSvc
    AuthMW --> AISvc
    SyncSvc --> PG
    AISvc --> PG
    SyncEngine --> Storage
    Notif --> NotifSvc
    AIClient --> AISvc
    Secure --> UI
```

## 10.2 Technology Stack Detail

### Mobile (Frontend)

| Layer | Choice | Justification |
|-------|--------|---------------|
| Framework | Expo SDK 52+ | OTA updates, notifications, biometrics |
| Language | TypeScript strict | Type safety at scale |
| Navigation | Expo Router (file-based) | Deep linking, auth groups |
| Local DB | expo-sqlite + Drizzle ORM | Type-safe queries, migrations |
| State | Zustand (UI) + TanStack Query (server) | Minimal boilerplate |
| Forms | React Hook Form + Zod | Validation parity with API |
| i18n | i18next + expo-localization | EN/RW/FR |
| Encryption | expo-crypto + SQLCipher plugin | At-rest security |
| Files | expo-image-picker, expo-document-picker, expo-av | Attachments |
| Notifications | expo-notifications | Local + push |

### Backend

| Layer | Choice | Justification |
|-------|--------|---------------|
| Runtime | Node.js 20 LTS | Ecosystem, hiring |
| Framework | Express.js 4.x | Mature, flexible |
| Validation | Zod | Shared schemas with mobile |
| ORM | Prisma | PostgreSQL migrations |
| Auth | jsonwebtoken + bcrypt | Per requirements |
| Email | Resend or SendGrid | Password reset |
| Push | Firebase Admin (FCM) + APNs | Cross-platform |
| AI | OpenAI API (GPT-4o-mini) for NLG; custom scoring service | Cost-effective |
| Logging | Pino + correlation ID | Structured logs |
| Testing | Vitest + Supertest | Fast unit/integration |

### Infrastructure

| Component | Choice |
|-----------|--------|
| Database | Supabase PostgreSQL 15 |
| File Storage | Supabase Storage |
| API Hosting | Railway / Render / Fly.io (containerized) |
| CDN | Cloudflare (asset delivery) |
| CI/CD | GitHub Actions |
| Crash Reporting | Sentry |
| Analytics | PostHog (privacy-friendly) |

## 10.3 Project Structure

### Mobile (`/mobile`)

```
mobile/
├── app/                    # Expo Router screens
│   ├── (auth)/
│   ├── (tabs)/
│   └── _layout.tsx
├── src/
│   ├── components/
│   ├── db/                 # Drizzle schema + migrations
│   ├── sync/
│   ├── services/
│   ├── hooks/
│   ├── stores/
│   ├── theme/
│   ├── i18n/
│   └── utils/
├── assets/
└── app.json
```

### Backend (`/backend`)

```
backend/
├── src/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── middleware/
│   ├── prisma/
│   └── utils/
├── tests/
└── Dockerfile
```

## 10.4 Data Model

### PostgreSQL Schema (Cloud)

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(100),
  locale VARCHAR(5) DEFAULT 'en',
  currency_code CHAR(3) DEFAULT 'USD',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- People
CREATE TABLE people (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  normalized_name VARCHAR(100),
  debt_score SMALLINT DEFAULT 50,
  score_tier VARCHAR(20),
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  device_id VARCHAR(50),
  version INTEGER DEFAULT 1,
  deleted_at TIMESTAMPTZ
);

-- Debts
CREATE TABLE debts (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  person_id UUID REFERENCES people(id),
  direction VARCHAR(20) NOT NULL, -- receivable | payable
  debt_type VARCHAR(20) NOT NULL, -- cash | product | service
  category VARCHAR(20) DEFAULT 'personal',
  amount DECIMAL(15,2),
  currency_code CHAR(3),
  quantity DECIMAL(10,2),
  unit_price DECIMAL(15,2),
  product_name VARCHAR(200),
  service_description TEXT,
  outstanding_amount DECIMAL(15,2),
  status VARCHAR(20) DEFAULT 'open',
  due_date DATE NOT NULL,
  notes TEXT,
  location JSONB,
  tags TEXT[],
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  device_id VARCHAR(50),
  version INTEGER DEFAULT 1,
  deleted_at TIMESTAMPTZ
);

-- Payments
CREATE TABLE payments (
  id UUID PRIMARY KEY,
  debt_id UUID REFERENCES debts(id),
  user_id UUID REFERENCES users(id),
  amount DECIMAL(15,2) NOT NULL,
  currency_code CHAR(3),
  payment_date TIMESTAMPTZ DEFAULT NOW(),
  note TEXT,
  created_at TIMESTAMPTZ,
  device_id VARCHAR(50),
  deleted_at TIMESTAMPTZ
);

-- Activities (append-only)
CREATE TABLE activities (
  id UUID PRIMARY KEY,
  user_id UUID,
  entity_type VARCHAR(20), -- debt | person
  entity_id UUID,
  activity_type VARCHAR(30),
  payload JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Attachments
CREATE TABLE attachments (
  id UUID PRIMARY KEY,
  debt_id UUID REFERENCES debts(id),
  file_type VARCHAR(20),
  storage_path VARCHAR(500),
  local_uri VARCHAR(500),
  file_size INTEGER,
  sync_status VARCHAR(20),
  created_at TIMESTAMPTZ
);

-- Reminders
CREATE TABLE reminders (
  id UUID PRIMARY KEY,
  debt_id UUID REFERENCES debts(id),
  remind_at TIMESTAMPTZ NOT NULL,
  type VARCHAR(30),
  fired BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ
);

-- Sync log
CREATE TABLE sync_cursors (
  user_id UUID PRIMARY KEY,
  last_pulled_at TIMESTAMPTZ,
  last_pushed_at TIMESTAMPTZ
);
```

### SQLite (Local) — Mirror + Sync Metadata

All tables include additional columns:
- `sync_status`: `synced` | `pending` | `conflict`
- `local_updated_at`: INTEGER (unix ms)

## 10.5 API Endpoints

### Auth `/api/v1/auth`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Create account |
| POST | `/login` | Returns access + refresh JWT |
| POST | `/refresh` | Refresh access token |
| POST | `/forgot-password` | Send reset email |
| POST | `/reset-password` | Set new password |
| DELETE | `/account` | Soft delete account + data |

### Sync `/api/v1/sync`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/push` | Batch upload changes |
| GET | `/pull?since=` | Delta download |
| GET | `/status` | Server cursor info |

### Resources `/api/v1`

| Method | Path | Description |
|--------|------|-------------|
| CRUD | `/people` | Person management |
| CRUD | `/debts` | Debt management |
| POST | `/debts/:id/payments` | Record payment |
| GET | `/search?q=` | Server search (online enhancement) |
| GET | `/reports/:period` | Aggregated reports |
| GET | `/people/:id/score` | Score + explanation |
| POST | `/ai/insights` | Generate narrative |
| POST | `/backup` | Encrypted snapshot |
| POST | `/restore` | Restore from backup |

### Push `/api/v1/notifications`

| Method | Path | Description |
|--------|------|-------------|
| POST | `/register-device` | Store FCM/APNs token |
| PUT | `/preferences` | Notification settings |

## 10.6 Sync Protocol

1. **Client** assigns UUID v4 to all entities at creation.
2. On mutation: write SQLite in transaction; add to `sync_queue` table.
3. **Push:** Client sends `{ entity, id, version, updated_at, device_id, payload }[]`.
4. **Server** compares version; if server newer → return conflict with server copy.
5. **Payments** always merged (union by id).
6. **Pull:** Server returns records where `updated_at > since`.
7. Client applies in transaction; UI refreshes via React Query invalidation.

## 10.7 AI / Scoring Service

### Rule-Based Engine (Offline)

```typescript
function calculateDebtScore(metrics: PersonMetrics): number {
  const consistency = metrics.onTimeSettleRate; // 0-1
  const lateness = 1 - Math.min(metrics.avgDaysLate / 30, 1);
  const settlement = metrics.settledRatio;
  const agePenalty = 1 - Math.min(metrics.avgOpenDays / 90, 1);
  const depth = Math.min(metrics.completedCycles / 10, 1);

  const raw =
    consistency * 30 +
    lateness * 25 +
    settlement * 20 +
    agePenalty * 15 +
    depth * 10;

  return Math.round(Math.max(0, Math.min(100, raw)));
}
```

### Cloud ML Enhancements (V1+)
- Repayment probability: logistic regression → gradient boosted trees as data grows
- Reminder timing: analyze historical `reminder_sent → payment` latency distribution
- NLG: GPT-4o-mini with structured prompt + metric JSON (no raw PII in prompt)

## 10.8 Security Implementation

| Layer | Implementation |
|-------|----------------|
| Password | bcrypt cost 12 |
| JWT | RS256 signed; access 15m, refresh 7d |
| Local DB | SQLCipher key from SecureStore |
| App Lock | expo-local-authentication + custom PIN hash |
| Attachments | Pre-signed URLs, 15min expiry |
| API | Rate limit 100 req/min/user; helmet.js |
| Secrets | Environment variables; never in repo |

## 10.9 Notification Architecture

| Type | Trigger | Channel |
|------|---------|---------|
| Due Today | Cron 07:00 local | Local + Push |
| Upcoming | 1 day before due | Local + Push |
| Overdue | Daily until settled | Local + Push |
| Weekly Summary | Sunday 18:00 | Push |
| Custom | User-defined dates | Local |

**Push payload (privacy-safe):**
```json
{ "title": "Smart Remind", "body": "You have debts due today", "data": { "screen": "dashboard" } }
```

## 10.10 WhatsApp Deep Link

```
https://wa.me/{phoneE164}?text={encodeURIComponent(message)}
```

Fallback if WhatsApp not installed: show copy-to-clipboard + SMS option.

## 10.11 Testing Strategy

| Layer | Coverage Target |
|-------|-----------------|
| Unit (scoring, sync merge) | 90% |
| Integration (API) | 80% |
| E2E (Detox) | Critical paths: auth, create debt, payment, sync |
| Manual | i18n QA, offline scenarios, biometrics |

## 10.12 DevOps

```yaml
# CI Pipeline (GitHub Actions)
- lint (ESLint + Prettier)
- typecheck (tsc --noEmit)
- unit tests
- build mobile (EAS)
- build + deploy API (Docker)
- E2E on staging
```

**Environments:** `dev` → `staging` → `production`  
**Mobile releases:** EAS Build + EAS Update for OTA JS bundles  
**DB migrations:** Prisma migrate deploy on API startup

---

# Phase 11 — Scalability Strategy

## 11.1 Scaling Dimensions

| Dimension | Initial (0–10K MAU) | Growth (10K–100K MAU) | Scale (100K–1M MAU) |
|-----------|---------------------|------------------------|---------------------|
| API | 1 container (512MB) | 3–5 containers + load balancer | K8s auto-scale 5–20 pods |
| Database | Supabase Pro single | Read replica + connection pool | Partition by user_id hash |
| Storage | Supabase 100GB | CDN cache attachments | Multi-region buckets |
| Push | FCM direct | Batch notification queue | Dedicated worker service |
| AI | Sync API calls | Queue + cache insights 24h | Fine-tuned model on anonymized aggregates |

## 11.2 Mobile Client Scalability

| Concern | Strategy |
|---------|----------|
| Large debt volumes (10K+) | Virtualized lists (FlashList); pagination 50/page |
| SQLite size | Archive settled debts > 2 years to cold storage table |
| Search | FTS5 virtual table in SQLite |
| Sync payload | Delta sync only; compress gzip |
| Memory | Image thumbnails max 200KB cached |

## 11.3 Backend Scalability

```mermaid
flowchart LR
    LB[Load Balancer] --> API1[API Instance]
    LB --> API2[API Instance]
    LB --> API3[API Instance]
    API1 --> Pool[PgBouncer]
    API2 --> Pool
    API3 --> Pool
    Pool --> Primary[(PostgreSQL Primary)]
    Primary --> Replica[(Read Replica)]
    API1 --> Redis[(Redis Cache)]
    API1 --> Queue[Job Queue]
    Queue --> Workers[Background Workers]
```

### Stateless API Design
- No server sessions; JWT only
- Idempotent endpoints (`Idempotency-Key` header on payments)
- Horizontal scale without sticky sessions

### Database Optimization
- Indexes: `(user_id, updated_at)`, `(user_id, due_date)`, `(person_id)`, GIN on `tags`
- Partition `activities` by month
- Materialized view `user_report_monthly` refreshed hourly

### Caching Strategy
| Data | TTL | Invalidation |
|------|-----|--------------|
| Report aggregates | 1 hour | On payment write |
| Debt scores | 24 hours | On payment/status change |
| User preferences | 15 min | On settings update |

## 11.4 Sync Scalability

- Batch push max 500 records per request
- Server-side pagination on pull (cursor-based)
- Exponential backoff: 1s, 2s, 4s, 8s, max 5 min
- Conflict rate monitoring; alert if > 1%

## 11.5 Multi-Region (V3)

| Region | Purpose |
|--------|---------|
| eu-west | EU users (GDPR) |
| af-south | East Africa latency |
| us-east | Americas |

- User `region` set at registration (device locale default)
- Data residency flag per account
- Cross-region read-only analytics replica

## 11.6 Cost Projections (Monthly)

| MAU | Infra Est. | Notes |
|-----|------------|-------|
| 1K | $50 | Supabase free tier + small API |
| 10K | $200 | Supabase Pro + 2 API instances |
| 50K | $800 | Replicas, Redis, push volume |
| 100K | $2,000 | K8s, dedicated workers, AI cache |

## 11.7 Observability at Scale

| Signal | Tool | Alert Threshold |
|--------|------|-----------------|
| API latency p95 | Sentry Performance | > 500ms |
| Error rate | Sentry | > 1% |
| Sync failures | Custom metric | > 2% |
| DB connections | Supabase dashboard | > 80% pool |
| Push delivery | FCM analytics | < 90% |

---

# Phase 12 — Risk Analysis

## 12.1 Risk Register

| ID | Risk | Likelihood | Impact | Mitigation | Owner |
|----|------|------------|--------|------------|-------|
| R01 | Data loss during sync conflict | Medium | Critical | Merge-safe payment logic; extensive sync tests; user conflict UI | Engineering |
| R02 | SQLite corruption on device | Low | High | WAL mode; transaction integrity; cloud backup prompt | Mobile |
| R03 | JWT theft / session hijack | Medium | High | Short TTL, refresh rotation, certificate pinning (V1.5) | Security |
| R04 | Regulatory misclassification as lender | Low | Critical | Clear ToS: tracking only, no lending; legal review pre-launch | Legal/Product |
| R05 | Poor i18n quality (Kinyarwanda) | Medium | Medium | Native speaker review; LQA sprint | Product |
| R06 | AI hallucination in insights | Medium | Medium | Template-first NLG; human-readable disclaimers; no legal advice | AI/Product |
| R07 | Push notification fatigue | High | Medium | Smart defaults; easy mute; weekly not daily for non-urgent | Product |
| R08 | Attachment storage costs | Medium | Medium | Size limits; premium tier; compression | Engineering |
| R09 | Supabase vendor lock-in | Medium | Medium | Abstract data layer; export tooling; migration runbook | Architecture |
| R10 | Low retention after first week | High | High | Onboarding optimization; first-debt wizard; D7 push | Growth |
| R11 | App store rejection (finance category) | Low | High | Accurate metadata; no payment processing claims | Product |
| R12 | Offline/online schema drift | Medium | High | Shared Zod schemas; migration version checks | Engineering |
| R13 | Privacy breach | Low | Critical | Encryption, pen test, bug bounty (V2), minimal data collection | Security |
| R14 | WhatsApp deep link blocked/unsupported | Low | Low | Fallback SMS/copy; don't depend on WA | Mobile |
| R15 | Scoring perceived as unfair | Medium | Medium | Transparent score breakdown screen; educational copy | Product |

## 12.2 Technical Debt Risks

| Risk | Prevention |
|------|------------|
| Monolithic API growth | Modular services by domain; extract AI worker at 50K MAU |
| Test gap on sync | Property-based tests for merge logic |
| Design inconsistency | Enforce design system Storybook (V1.5) |

## 12.3 Business Continuity

| Scenario | Plan |
|----------|------|
| Supabase outage | App fully functional offline; queue sync |
| API outage | Same as above; status page |
| Key personnel loss | Documented architecture (this spec); bus factor ≥ 2 |
| Data center loss | Supabase multi-AZ; backups daily |

## 12.4 Compliance Roadmap

| Regulation | V1 | V2 |
|------------|----|----|
| GDPR (EU) | Export, delete, privacy policy | DPA, EU hosting option |
| POPIA (SA) | Consent flows | Local rep if required |
| Rwanda DPP Law | Privacy policy localization | Data residency assessment |

## 12.5 Go/No-Go Launch Criteria

| Gate | Criteria |
|------|----------|
| Security | Pen test critical findings resolved |
| Quality | Crash-free ≥ 99.5%; P0 bugs = 0 |
| Performance | Cold start < 2.5s on test devices |
| Legal | ToS + Privacy Policy published |
| i18n | EN + RW 100% translated; FR ≥ 95% |
| Sync | 99% success in beta (n ≥ 50 users) |

---

# Appendices

## Appendix A — Glossary

| Term | Definition |
|------|------------|
| Receivable | Money owed **to** the user |
| Payable | Money the user owes **to** others |
| Debt Score | 0–100 reliability rating per person |
| Sync Queue | Local outbox of pending cloud writes |
| Tombstone | Soft-delete marker for sync propagation |

## Appendix B — Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ PERSON : owns
    USER ||--o{ DEBT : owns
    PERSON ||--o{ DEBT : has
    DEBT ||--o{ PAYMENT : receives
    DEBT ||--o{ ATTACHMENT : has
    DEBT ||--o{ REMINDER : schedules
    DEBT ||--o{ ACTIVITY : logs
    PERSON ||--o{ ACTIVITY : logs
```

## Appendix C — Debt Status State Machine

```mermaid
stateDiagram-v2
    [*] --> open: Create debt
    open --> partial: Partial payment
    open --> settled: Full payment
    open --> overdue: Due date passed
    partial --> partial: Another partial
    partial --> settled: Final payment
    partial --> overdue: Due date passed
    overdue --> partial: Partial payment
    overdue --> settled: Full payment
    open --> cancelled: User cancel
    partial --> cancelled: User cancel
    overdue --> cancelled: User cancel
    settled --> [*]
    cancelled --> [*]
```

## Appendix D — Sample API Payloads

### Create Debt Request

```json
{
  "person_id": "550e8400-e29b-41d4-a716-446655440000",
  "direction": "receivable",
  "debt_type": "cash",
  "category": "business",
  "amount": 50000,
  "currency_code": "RWF",
  "due_date": "2026-08-01",
  "notes": "Inventory credit",
  "tags": ["client", "urgent"],
  "reminder_dates": ["2026-07-31", "2026-08-01"]
}
```

### Sync Push Request

```json
{
  "device_id": "device-abc-123",
  "changes": [
    {
      "entity": "debt",
      "id": "uuid",
      "version": 2,
      "updated_at": "2026-07-05T10:00:00Z",
      "action": "upsert",
      "payload": { }
    }
  ]
}
```

### Score Response

```json
{
  "person_id": "uuid",
  "score": 72,
  "tier": "good",
  "factors": {
    "repayment_consistency": 0.85,
    "late_payment_penalty": 0.70,
    "outstanding_ratio": 0.60,
    "debt_age": 0.90,
    "history_depth": 0.55
  },
  "repayment_probability": 0.78,
  "explanation": "Jean usually pays within 5 days of reminders. 2 of 3 past debts were settled on time."
}
```

## Appendix E — i18n Key Structure

```
locales/
├── en/
│   ├── common.json
│   ├── debts.json
│   ├── reports.json
│   └── auth.json
├── rw/
│   └── ...
└── fr/
    └── ...
```

## Appendix F — Premium Tier (V2 Preview)

| Feature | Free | Premium |
|---------|------|---------|
| Active debts | 50 | Unlimited |
| Attachments per debt | 2 | 5 |
| AI insights | Basic | Advanced predictions |
| Family workspace | — | Up to 5 members |
| Export PDF | — | ✓ |
| Priority support | — | ✓ |

## Appendix G — Third-Party Dependencies

| Package | Purpose | License |
|---------|---------|---------|
| expo | Mobile framework | MIT |
| drizzle-orm | ORM | Apache 2.0 |
| @tanstack/react-query | Server state | MIT |
| zustand | Client state | MIT |
| i18next | i18n | MIT |
| prisma | Server ORM | Apache 2.0 |
| zod | Validation | MIT |
| lucide-react-native | Icons | ISC |

## Appendix H — Document Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2026-07-05 | Product & Engineering | Initial master specification |

---

## Sign-Off

| Role | Name | Status | Date |
|------|------|--------|------|
| Product Manager | — | Approved | 2026-07-05 |
| Technical Architect | — | Approved | 2026-07-05 |
| UX Lead | — | Approved | 2026-07-05 |
| Engineering Lead | — | Approved | 2026-07-05 |

---

**End of Document**

*Smart Remind Master Specification v1.0.0 — Single Source of Truth for all design, development, testing, deployment, and AI implementation phases.*
