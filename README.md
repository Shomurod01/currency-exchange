# Mobile Currency Exchange System

## Part 1 – Conceptual Design

### 1. General Information

| Field | Value |
|-------|-------|
| **Project Name** | Mobile Currency Exchange System |
| **Project Authors** | Shomurod Mamadjonov |
| **Student ID** | 40470 |
| **Field of Study** | Mobile application devolopment |
| **Year / Semester** | 2025/2026 7 semester |
| **Supervisor** | Marcin Kacprowicz |
| **Submission Date** | 2026/01/22 |

---

### 2. Project Description

#### 2.1 Project Objective

The aim of this project is to create a **mobile application** that enables virtual currency exchange, including:
- Real-time currency rate browsing
- Buy/sell currency transactions
- Multi-currency wallet management
- Transaction history tracking

The system uses the **National Bank of Poland (NBP) API** as the data source for real-time exchange rates. Users can register, deposit virtual PLN funds, and exchange between supported currencies.

#### 2.2 Project Scope

The system consists of three main modules:

| Module | Technology | Description |
|--------|------------|-------------|
| **Mobile Application** | React Native (Expo) | Cross-platform mobile app for iOS, Android, and Web |
| **Web Service (REST API)** | Node.js + Express | Backend API handling authentication, transactions, and rate fetching |
| **Database** | SQLite | Local persistent storage for users, wallets, transactions, and rates |

---

### 3. System Requirements

#### 3.1 Functional Requirements

| ID | Function Name | Description | Priority |
|----|---------------|-------------|----------|
| F1 | User Registration | Users can create an account with email, password, and full name | High |
| F2 | User Login | Registered users can authenticate using email and password | High |
| F3 | View Current Rates | Display real-time exchange rates from NBP API | High |
| F4 | Currency Exchange (BUY) | Users can buy foreign currency using PLN | High |
| F5 | Currency Exchange (SELL) | Users can sell foreign currency for PLN | High |
| F6 | Deposit Funds | Users can deposit PLN to their wallet (simulated) | High |
| F7 | View Wallet Balances | Display all currency balances for the user | High |
| F8 | Transaction History | View paginated list of past transactions | Medium |
| F9 | View Currency Details | Get detailed rate info for a specific currency | Medium |
| F10 | Historical Rates | View historical rates for a currency (30 days) | Low |
| F11 | User Profile | View and manage user profile information | Medium |
| F12 | Rate Refresh | Force refresh exchange rates from NBP API | Low |

#### 3.2 Non-Functional Requirements

| ID | Name | Description | Category |
|----|------|-------------|----------|
| N1 | Response Time | System response time ≤ 2 seconds | Performance |
| N2 | Security | JWT-based authentication with 24-hour token expiration | Security |
| N3 | Password Security | Passwords hashed using bcrypt | Security |
| N4 | Cross-Platform | App works on iOS, Android, and Web | Portability |
| N5 | Data Caching | Exchange rates cached for 1 hour to reduce API calls | Performance |
| N6 | Offline Fallback | System falls back to cached rates if NBP API is unavailable | Reliability |
| N7 | API Timeout | Network requests timeout after 10 seconds | Reliability |

---

### 4. UML Diagrams

#### 4.1 Use Case Diagram

![alt text](docs/mermaid-diagram-2026-01-12-174350.png)

#### 4.2 Class Diagram

![alt text](docs/mermaid-diagram-2026-01-12-174438.png)
---

### 5. Database Design

#### ERD (Entity-Relationship Diagram)

![alt text](docs/mermaid-diagram-2026-01-12-174513.png)

#### Table Descriptions

| Table | Description | Primary Key | Foreign Keys |
|-------|-------------|-------------|--------------|
| `users` | Stores user account information | `id` | - |
| `wallets` | Stores currency balances per user | `id` | `user_id` → `users.id` |
| `transactions` | Records all buy/sell/deposit operations | `id` | `user_id` → `users.id` |
| `exchange_rates` | Cached current exchange rates from NBP | `id` | - |
| `historical_rates` | Historical mid-rates for charts | `id` | - |

#### Data Types

| Column Type | SQLite Type | Description |
|-------------|-------------|-------------|
| IDs | `INTEGER` | Auto-incrementing primary keys |
| Text fields | `TEXT` | Emails, names, currency codes |
| Amounts/Rates | `REAL` | Floating-point numbers |
| Timestamps | `DATETIME` | ISO 8601 formatted dates |
| Dates | `DATE` | Date only (for historical rates) |

---

### 6. System Architecture

![alt text](docs/mermaid-diagram-2026-01-12-174552.png)

#### Data Flow

1. **Authentication Flow**: User enters credentials → API validates → JWT token issued → Token stored securely on device
2. **Rate Fetching**: App requests rates → API checks cache age → If stale, fetches from NBP → Returns rates to app
3. **Transaction Flow**: User initiates exchange → API validates balance → Calculates using current rates → Updates wallets → Records transaction

---

### 7. Project Implementation Plan

| Stage | Description | Deadline | Responsible Person |
|-------|-------------|----------|-------------------|
| 1 | Requirements Analysis | Week 1 | Shomurod Mamadjonov |
| 2 | Database Schema Design | Week 1 | Shomurod Mamadjonov |
| 3 | Backend API Development | Week 1 | Shomurod Mamadjonov |
| 4 | Mobile App UI/UX Design | Week 2 | Shomurod Mamadjonov |
| 5 | Mobile App Core Features | Week 2 | Shomurod Mamadjonov |
| 6 | API Integration | Week 2 | Shomurod Mamadjonov |
| 7 | Testing & Bug Fixes | Week 3 | Shomurod Mamadjonov |
| 8 | Documentation | Week 3 | Shomurod Mamadjonov |
| 9 | Final Presentation | Week 3 | Shomurod Mamadjonov |

---

### 8. Conclusions and Possible Extensions

#### Completed Features
- ✅ User authentication (register/login)
- ✅ Real-time exchange rates from NBP API
- ✅ Multi-currency wallet system
- ✅ Buy/Sell currency transactions
- ✅ Transaction history with pagination
- ✅ Cross-platform support (iOS, Android, Web)

#### Possible Extensions
| Feature | Description | Complexity |
|---------|-------------|------------|
| Push Notifications | Notify users of significant rate changes | Medium |
| Rate Alerts | Set custom alerts for target exchange rates | Medium |
| Favorite Currencies | Mark frequently used currencies | Low |
| Charts & Analytics | Visualize rate trends over time | High |
| Biometric Auth | Face ID / Fingerprint login | Medium |
| Multi-language Support | Internationalization (i18n) | Medium |
| Real Money Integration | Connect to actual payment gateways | High |
| P2P Exchange | Allow users to trade with each other | High |

---

### 9. Sources

#### APIs
- [NBP Web API](https://api.nbp.pl/) - National Bank of Poland exchange rate data

#### Technologies & Documentation
- [React Native](https://reactnative.dev/) - Mobile app framework
- [Expo](https://docs.expo.dev/) - React Native development platform
- [Express.js](https://expressjs.com/) - Node.js web framework
- [SQLite](https://www.sqlite.org/) - Embedded database
- [JWT (JSON Web Tokens)](https://jwt.io/) - Authentication standard
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js) - Password hashing
- [Axios](https://axios-http.com/) - HTTP client
- [React Query](https://tanstack.com/query/) - Data fetching & caching

---

## Quick Start

### Prerequisites
- Node.js (v18+)
- npm or bun
- Expo CLI (`npm install -g expo-cli`)

### Backend Setup
```bash
cd api
cp .env.example .env   # then set JWT_SECRET
npm install
npm run dev  # Starts server on http://localhost:3000
```

### Mobile App Setup
```bash
cd mobile
npm install
npx expo start  # Start Expo development server
```

### Running the App
- **iOS Simulator**: Press `i` in the Expo CLI
- **Android Emulator**: Press `a` in the Expo CLI  
- **Web Browser**: Press `w` in the Expo CLI
- **Physical Device**: Scan QR code with Expo Go app

---

## API Reference

See [api/api.md](./api/api.md) for complete API documentation

### One server for the API and the web app

```bash
cd mobile && npm ci && npm run build:web
cd ../api && npm ci && npm start
```

When `mobile/dist` exists, the API serves the web version of the app at `/` and
its own summary at `/api`. "Try as a guest" on the login screen creates a
throwaway account with virtual money. For a phone build, set
`EXPO_PUBLIC_API_URL` to the address of the API.
