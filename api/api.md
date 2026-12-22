# Currency Exchange API Reference

Version: 1.0.0
Base URL: http://localhost:3000

## Overview
- **Root**: `GET /` returns service info and top-level endpoints.
- **Base path for API**: `/api`
- **Auth**: JWT Bearer tokens for protected endpoints.
- **Content Type**: application/json

## Authentication
- **Scheme**: HTTP Bearer
- **Header**: `Authorization: Bearer <token>`
- **Expiration**: 24 hours

Common auth errors:
- 401: `{"error":"Access token required"}`
- 403: `{"error":"Invalid or expired token"}`

---

## Root

### GET /
- **Description**: Service metadata and endpoints map.
- **Auth**: None
- **Responses**:
  - 200:
    ```json
    {
      "message": "Currency Exchange API",
      "version": "1.0.0",
      "endpoints": {
        "auth": "/api/auth",
        "balance": "/api/balance",
        "transactions": "/api/transactions",
        "rates": "/api/rates"
      }
    }
    ```

---

## Auth

### POST /api/auth/register
- **Description**: Register a new user and get a JWT.
- **Auth**: None
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "string(min 6)",
    "fullName": "John Doe"
  }
  ```
- **Responses**:
  - 201:
    ```json
    {
      "message": "User registered successfully",
      "token": "<jwt>",
      "user": { "id": 1, "email": "user@example.com", "fullName": "John Doe" }
    }
    ```
  - 400: `{"error":"All fields are required"}` or `{"error":"Password must be at least 6 characters"}`
  - 409: `{"error":"Email already registered"}`
  - 500: `{"error":"Registration failed"}`

- **cURL**
  ```bash
  curl -X POST http://localhost:3000/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{"email":"user@example.com","password":"secret12","fullName":"John Doe"}'
  ```

### POST /api/auth/login
- **Description**: Login and get a JWT.
- **Auth**: None
- **Request Body**:
  ```json
  { "email": "user@example.com", "password": "secret12" }
  ```
- **Responses**:
  - 200:
    ```json
    {
      "message": "Login successful",
      "token": "<jwt>",
      "user": { "id": 1, "email": "user@example.com", "fullName": "John Doe" }
    }
    ```
  - 400: `{"error":"Email and password required"}`
  - 401: `{"error":"Invalid credentials"}`
  - 500: `{"error":"Login failed"}`

- **cURL**
  ```bash
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"user@example.com","password":"secret12"}'
  ```

### GET /api/auth/me
- **Description**: Get current user profile.
- **Auth**: Bearer
- **Responses**:
  - 200:
    ```json
    {
      "user": {
        "id": 1,
        "email": "user@example.com",
        "full_name": "John Doe",
        "created_at": "2025-01-01T10:00:00.000Z"
      }
    }
    ```
  - 401/403: see Authentication
  - 404: `{"error":"User not found"}`
  - 500: `{"error":"Failed to fetch profile"}`

- **cURL**
  ```bash
  curl http://localhost:3000/api/auth/me -H "Authorization: Bearer <jwt>"
  ```

---

## Balance

Base path: `/api/balance`
All endpoints require Bearer token.

### GET /api/balance/
- **Description**: Get all wallet balances for the user.
- **Auth**: Bearer
- **Responses**:
  - 200:
    ```json
    {
      "wallets": [
        { "currency_code": "PLN", "balance": 1000.0, "updated_at": "2025-01-01T10:00:00Z" },
        { "currency_code": "USD", "balance": 12.34, "updated_at": "2025-01-01T10:00:00Z" }
      ]
    }
    ```
  - 500: `{"error":"Failed to fetch balances"}`

- **cURL**
  ```bash
  curl http://localhost:3000/api/balance/ -H "Authorization: Bearer <jwt>"
  ```

### POST /api/balance/deposit
- **Description**: Deposit funds to a wallet (simulated).
- **Auth**: Bearer
- **Request Body**:
  ```json
  { "amount": 100.5, "currency": "PLN" }
  ```
  - `currency` defaults to `PLN` if omitted.
- **Responses**:
  - 200:
    ```json
    {
      "message": "Deposit successful",
      "currency": "PLN",
      "amount": 100.5,
      "newBalance": 1100.5
    }
    ```
  - 400: `{"error":"Invalid amount"}`
  - 500: `{"error":"Deposit failed"}`

- **cURL**
  ```bash
  curl -X POST http://localhost:3000/api/balance/deposit \
    -H "Authorization: Bearer <jwt>" -H "Content-Type: application/json" \
    -d '{"amount":250,"currency":"PLN"}'
  ```

---

## Transactions

Base path: `/api/transactions`
All endpoints require Bearer token.

### GET /api/transactions/history
- **Description**: Paginated transaction history.
- **Auth**: Bearer
- **Query Params**:
  - `limit` integer, default 50
  - `offset` integer, default 0
- **Responses**:
  - 200:
    ```json
    {
      "transactions": [
        {
          "id": 1,
          "transaction_type": "BUY",
          "from_currency": "PLN",
          "to_currency": "USD",
          "from_amount": 400.0,
          "to_amount": 100.0,
          "exchange_rate": 4.0,
          "status": "COMPLETED",
          "created_at": "2025-01-01T10:00:00Z"
        }
      ],
      "pagination": { "total": 1, "limit": 50, "offset": 0 }
    }
    ```
  - 500: `{"error":"Failed to fetch transactions"}`

- **cURL**
  ```bash
  curl "http://localhost:3000/api/transactions/history?limit=20&offset=0" \
    -H "Authorization: Bearer <jwt>"
  ```

### POST /api/transactions/exchange
- **Description**: Execute currency exchange (BUY or SELL).
- **Auth**: Bearer
- **Request Body**:
  ```json
  {
    "fromCurrency": "PLN",
    "toCurrency": "USD",
    "amount": 400.0,
    "type": "BUY"
  }
  ```
  - `type` is `"BUY"` or `"SELL"`.
  - For BUY: uses `ask_rate` of `toCurrency`.
  - For SELL: uses `bid_rate` of `fromCurrency`.
- **Responses**:
  - 200:
    ```json
    {
      "message": "Exchange successful",
      "transaction": {
        "transactionId": 123,
        "fromCurrency": "PLN",
        "toCurrency": "USD",
        "fromAmount": 400.0,
        "toAmount": 100.0,
        "exchangeRate": 4.0
      }
    }
    ```
  - 400: e.g. `{"error":"Invalid transaction parameters"}`, `{"error":"Cannot exchange same currency"}`, `{"error":"Exchange rate not available"}`, `{"error":"Insufficient balance"}`
- **cURL**
  ```bash
  curl -X POST http://localhost:3000/api/transactions/exchange \
    -H "Authorization: Bearer <jwt>" -H "Content-Type: application/json" \
    -d '{"fromCurrency":"PLN","toCurrency":"USD","amount":400,"type":"BUY"}'
  ```

---

## Rates

Base path: `/api/rates`
Auth: None for all listed endpoints.

Entity (from DB): `exchange_rates`
- `currency_code` string (e.g., "USD")
- `currency_name` string (e.g., "US Dollar")
- `bid_rate` number
- `ask_rate` number
- `last_updated` ISO string

### GET /api/rates/current
- **Description**: Current exchange rates (cached up to 1 hour).
- **Responses**:
  - 200:
    ```json
    {
      "rates": [
        {
          "currency_code": "USD",
          "currency_name": "US Dollar",
          "bid_rate": 3.95,
          "ask_rate": 4.05,
          "last_updated": "2025-01-01T10:00:00Z"
        }
      ],
      "source": "cache|nbp|cache_fallback",
      "lastUpdated": "2025-01-01T10:00:00Z",
      "warning": "Using cached data due to API error"
    }
    ```
  - 503: `{"error":"Unable to fetch exchange rates"}`

- **cURL**
  ```bash
  curl http://localhost:3000/api/rates/current
  ```

### GET /api/rates/currency/:code
- **Description**: Get the current rate for a currency code.
- **Path Params**:
  - `code` string, e.g., `USD`, `EUR`
- **Responses**:
  - 200:
    ```json
    { "rate": {
      "currency_code":"USD",
      "currency_name":"US Dollar",
      "bid_rate":3.95,
      "ask_rate":4.05,
      "last_updated":"2025-01-01T10:00:00Z"
    } }
    ```
  - 404: `{"error":"Currency not found"}`
  - 500: `{"error":"Failed to fetch rate"}`

- **cURL**
  ```bash
  curl http://localhost:3000/api/rates/currency/USD
  ```

### GET /api/rates/history/:code
- **Description**: Get historical mid rates for a currency.
- **Path Params**:
  - `code` string
- **Query Params**:
  - `days` integer, default 30
- **Responses**:
  - 200:
    ```json
    {
      "currency": "USD",
      "rates": [
        { "date": "2025-01-01", "rate": 3.99 },
        { "date": "2025-01-02", "rate": 4.01 }
      ]
    }
    ```
  - 200 cache fallback:
    ```json
    {
      "currency": "USD",
      "rates": [
        { "date": "2025-01-02", "rate": 4.01 }
      ],
      "source": "cache"
    }
    ```
  - 404: `{"error":"Historical data not available"}`

- **cURL**
  ```bash
  curl "http://localhost:3000/api/rates/history/USD?days=30"
  ```

### POST /api/rates/refresh
- **Description**: Force refresh from NBP and cache.
- **Auth**: None
- **Responses**:
  - 200:
    ```json
    {
      "message": "Rates refreshed successfully",
      "count": 42,
      "timestamp": "2025-01-01T10:00:00.000Z"
    }
    ```
  - 500: `{"error":"Failed to refresh rates"}`

- **cURL**
  ```bash
  curl -X POST http://localhost:3000/api/rates/refresh -H "Authorization: Bearer <jwt>"
  ```

---

## Error Handling
Global error handler may return:
- 400 ValidationError: `{"error":"<message>"}`
- 401 Unauthorized: `{"error":"Unauthorized"}`
- 500 Internal:
  - Production: `{"error":"Internal server error"}`
  - Development: `{"error":"Internal server error","message":"<details>"}`

---

## Notes
- Some numeric fields are stored as numbers; formatting shown is illustrative.
- All timestamps are ISO strings unless otherwise noted.
