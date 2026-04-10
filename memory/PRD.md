# DirectRide - Product Requirements Document

## Overview
DirectRide is an Uber-like rideshare marketplace where drivers pay subscription fees to access the platform, and riders pay drivers directly with zero commission taken by the platform.

## Business Model
- **Revenue**: Driver subscription fees (Basic $29/mo, Pro $59/mo, Elite $99/mo)
- **Zero Commission**: 100% of ride fares go directly to drivers
- **Differentiation**: Transparent pricing, driver-first economics

## Tech Stack
- **Frontend**: React Native (Expo SDK 54) with expo-router
- **Backend**: FastAPI (Python) with MongoDB
- **Auth**: JWT + Google OAuth (Emergent Auth)
- **Payments**: Stripe Connect (via emergentintegrations)
- **AI**: OpenAI GPT-5.2 (demand prediction)
- **Maps**: Simulated (NYC locations)

## MVP Features (Phase 1)

### Authentication
- [x] JWT email/password login & registration
- [x] Role-based auth (rider/driver/admin)
- [x] Google OAuth via Emergent Auth
- [x] Brute force protection
- [x] Quick demo login buttons

### Rider App
- [x] Welcome/onboarding screen with value propositions
- [x] Simulated map view with nearby drivers
- [x] Pickup/dropoff location selection (NYC landmarks)
- [x] Fare estimation with transparent breakdown
- [x] "100% goes to driver" badge
- [x] Ride booking with nearest driver matching
- [x] Active ride tracking with status updates
- [x] Ride history
- [x] Profile management

### Driver App
- [x] Earnings dashboard (today, weekly, total)
- [x] Online/offline toggle
- [x] Pending ride requests with accept/reject
- [x] Active ride management (start, complete)
- [x] Subscription plan selection (Basic/Pro/Elite)
- [x] Stripe checkout integration
- [x] Rating display
- [x] Profile with vehicle/license info

### Admin Panel
- [x] Analytics dashboard (riders, drivers, rides, revenue)
- [x] Driver management (list, approve/reject)
- [x] Subscription monitoring
- [x] Revenue tracking (subscription-based only)

### Matching Engine
- [x] Nearest driver matching (Haversine distance)
- [x] Driver availability filtering (online + active subscription)
- [x] Subscription-tier priority

### AI Features
- [x] Demand prediction via GPT-5.2
- [x] Hotspot identification
- [x] Peak hour predictions

## Database Collections
- `users` - All users (rider, driver, admin) with role-specific fields
- `rides` - All ride records with status tracking
- `subscriptions` - Driver subscription records
- `payment_transactions` - Stripe payment records
- `login_attempts` - Brute force protection

## Seed Data
- 1 admin, 1 test rider, 5 test drivers
- 10 sample rides (8 completed, 2 cancelled)
- Pre-configured subscription tiers

## Phase 2 (Planned)
- [ ] Real-time WebSocket updates
- [ ] Boost system for priority visibility
- [ ] Fleet accounts (B2B)
- [ ] Driver analytics SaaS
- [ ] Local business ads marketplace
- [ ] Loyalty rewards system
- [ ] Real map integration (Google Maps)
- [ ] Push notifications
