# Playwright QA Framework

[![Tests](https://github.com/undefined-username-error/QA-Demo/actions/workflows/playwright.yml/badge.svg)](https://github.com/undefined-username-error/QA-Demo/actions/workflows/playwright.yml) [![QA documentation](https://img.shields.io/badge/docs-QA-0969DA)](https://undefined-username-error.github.io/QA-Demo/docs/) [![Playwright report](https://img.shields.io/badge/report-Playwright-2EAD33)](https://undefined-username-error.github.io/QA-Demo/playwright/) [![Allure report](https://img.shields.io/badge/report-Allure-FF6600)](https://undefined-username-error.github.io/QA-Demo/allure/) [![Monocart report](https://img.shields.io/badge/report-Monocart-1F6FEB)](https://undefined-username-error.github.io/QA-Demo/monocart/)

A QA automation portfolio project. It has two parts:

1. **A Playwright + TypeScript test framework** in [`playwright/`](playwright) that covers TechStore with browser, API, accessibility and performance tests.
2. **TechStore**, the _system under test_: a demo online store for computers and gaming gear, built with **Nuxt 4**, **Vue 3**, **Vuetify 4** and **TypeScript**. It includes a REST API that keeps its data in memory, and has its own unit tests.

The app is built to be tested. It has stable `data-testid` attributes, predictable seed data, demo accounts for each role, deliberate edge cases such as a locked user, a declined card and out-of-stock products, and an endpoint that resets all data between test runs.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Demo accounts](#demo-accounts)
- [Test data and edge cases](#test-data-and-edge-cases)
- [Application features](#application-features)
- [Project structure](#project-structure)
- [REST API reference](#rest-api-reference)
- [Playwright tests](#playwright-tests)
- [Unit tests](#unit-tests)
- [QA documentation](#qa-documentation)
- [Code quality and git hooks](#code-quality-and-git-hooks)
- [Testability conventions](#testability-conventions)
- [Vuetify components used](#vuetify-components-used)

---

## Tech stack

| Area          | Technology                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Tests         | [Playwright](https://playwright.dev) + TypeScript, with `desktop` (Chrome) and `mobile` (iPhone 17) projects                         |
| Framework     | [Nuxt 4](https://nuxt.com) (Vue 3, Vite), running as a single-page app                                                               |
| UI components | [Vuetify 4](https://vuetifyjs.com/en/components/) (Material Design), [Material Design Icons](https://pictogrammers.com/library/mdi/) |
| API           | Nuxt server routes ([Nitro](https://nitro.build) / h3)                                                                               |
| Validation    | [Zod](https://zod.dev) on the API, Vuetify rules in the forms                                                                        |
| Data          | In-memory store with seed data. No database.                                                                                         |
| Language      | TypeScript (strict), with types shared by the front end and the API                                                                  |
| Unit tests    | [Vitest](https://vitest.dev), `@nuxt/test-utils`, `@vue/test-utils`, happy-dom                                                       |
| Code quality  | ESLint (with `eslint-plugin-playwright`), Prettier, Husky, lint-staged, commitlint (Conventional Commits)                            |

## Getting started

### Requirements

- Node.js **22.22.3 or newer** (see `.nvmrc`; run `nvm use`)
- npm 10 or newer

### Install and run

```bash
nvm use            # switch to the Node version in .nvmrc
npm install        # install dependencies (also sets up the git hooks)
cp .env.example .env
npx playwright install chromium webkit   # browsers for the tests
npm run dev        # start the dev server on http://localhost:3000
```

Open <http://localhost:3000>. You will be sent to the login page. Click one of the demo accounts to fill in the form.

### All scripts

| Command                                                    | What it does                                                           |
| ---------------------------------------------------------- | ---------------------------------------------------------------------- |
| `npm test`                                                 | Runs all Playwright tests (`desktop`, `mobile` and `api`)              |
| `npm run test:desktop` / `test:mobile`                     | Runs one Playwright project                                            |
| `npm run test:e2e` / `test:api`                            | Runs only the browser or the API tests                                 |
| `npm run test:a11y`                                        | Runs only the accessibility tests                                      |
| `npm run test:smoke` / `test:critical` / `test:regression` | Runs the tests with that tag                                           |
| `npm run test:performance`                                 | Runs the performance budgets (needs a production build)                |
| `npm run test:flaky`                                       | Runs every test three times and fails on flaky ones                    |
| `npm run test:report:monocart` / `test:report:allure`      | Opens the Monocart or the Allure report                                |
| `npm run test:e2e:coverage`                                | Runs the browser tests in Chrome and measures code coverage of the app |
| `npm run test:ui`                                          | Opens Playwright's UI mode                                             |
| `npm run test:report`                                      | Opens the last HTML test report                                        |
| `npm run dev`                                              | Starts the dev server with hot reload on port 3000                     |
| `npm run build`                                            | Builds the app for production into `.output/`                          |
| `npm run preview`                                          | Serves the production build locally                                    |
| `npm start`                                                | Runs the production server (`node .output/server/index.mjs`)           |
| `npm run typecheck`                                        | Type-checks the front end and the API with `vue-tsc`                   |
| `npm run test:unit`                                        | Runs all Vitest tests                                                  |
| `npm run test:unit:watch`                                  | Runs Vitest in watch mode                                              |
| `npm run test:coverage`                                    | Runs Vitest with coverage and checks the thresholds                    |
| `npm run lint` / `lint:fix`                                | Runs ESLint, or fixes what it can                                      |
| `npm run format` / `format:check`                          | Formats with Prettier, or only checks                                  |

### Environment variables

| Variable                                                              | Default                  | Description                                                                                     |
| --------------------------------------------------------------------- | ------------------------ | ----------------------------------------------------------------------------------------------- |
| `PORT`                                                                | `3000`                   | Port for the server                                                                             |
| `ENABLE_TEST_API`                                                     | `true`                   | Set it to `false` to turn off `POST /api/test/reset`                                            |
| `BASE_URL`                                                            | `http://localhost:$PORT` | The URL Playwright tests run against. Leave it unset locally; set it only to test another host. |
| `CUSTOMER_EMAIL`, `ADMIN_EMAIL`, `LOCKED_EMAIL` and their `_PASSWORD` | the demo accounts        | Credentials the tests use                                                                       |

Copy `.env.example` to `.env` and change the values if needed. `.env` is ignored by git. Test code reads the values through `playwright/config/env.ts`.

> **Note:** all data lives in memory. When you restart the server, or call `POST /api/test/reset`, everything returns to the seed data.

## Demo accounts

The login page shows these accounts. Click one to fill in the form.

| Role            | Email                    | Password       | Notes                                        |
| --------------- | ------------------------ | -------------- | -------------------------------------------- |
| Customer        | `customer@techstore.dev` | `Customer123!` | Has a saved shipping address                 |
| Admin           | `admin@techstore.dev`    | `Admin123!`    | Goes to the admin dashboard after logging in |
| Locked customer | `locked@techstore.dev`   | `Locked123!`   | Login fails with **423 Locked**              |

You can also create a new customer account on the **Register** page.

## Test data and edge cases

The seed data has deliberate edge cases for positive and negative testing.

| Scenario              | How to trigger it                                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------------------------- |
| Locked account        | Log in as `locked@techstore.dev` → "This account is locked" (HTTP 423)                                      |
| Wrong credentials     | Any wrong password → "Invalid email or password." (HTTP 401)                                                |
| Out-of-stock products | _Chromebook Go 11_ and _USB-C Docking Station_: "Add to cart" is disabled, and the API returns 409          |
| Low stock             | _Podcast USB Microphone_ (1 left), _WorkStation X17_ (2), _PowerCore 850W PSU_ (3)                          |
| Quantity limit        | A cart line can hold at most 10 items, and never more than the stock                                        |
| Discounted products   | Several products have a discount, shown as a struck-through price and a "-X%" chip                          |
| Coupons               | `WELCOME10` (10%), `GAMER20` (20%), `QA50` (50%). Any other code is rejected. Codes are not case-sensitive. |
| Successful payment    | Card `4242 4242 4242 4242`, any future expiry date (MM/YY), any 3-digit CVC                                 |
| Declined payment      | Card `4000 0000 0000 0002` → "Your card was declined." (HTTP 402)                                           |
| Invalid card          | Any number that fails the Luhn check → validation error                                                     |
| Shipping cost         | Standard is $9.99, and free at $100 or more after the coupon. Express is $24.99. Store pickup is free.      |
| Order cancel rules    | Only `pending` or `paid` orders can be cancelled. Cancelling puts the items back in stock.                  |
| Access control        | A customer who opens `/admin` gets a 403 page. The admin API returns 403 for customers.                     |
| Unknown routes        | `/anything` shows a 404 page. `/api/anything` returns a JSON 404.                                           |

## Application features

### Customer

- **Login and register**: form validation, show or hide the password, a password strength meter, a terms checkbox, and API error messages.
- **Catalog (`/`)**
  - A carousel of featured products
  - Category chips with product counts
  - Search from the app bar, which matches name, brand, description and tags
  - Filters: price range, brands, minimum rating, in stock only, and on sale
  - Sorting, grid and list views, pagination, and page size
  - **Every filter is stored in the URL**, so you can open any view directly with a link (handy for tests)
  - Loading skeletons and an empty state
- **Product page (`/products/:id`)**: breadcrumbs, price with discount, stock status, a quantity input, add to cart, a wishlist button, panels for shipping and returns, tabs for the description, specifications and reviews, a rating breakdown, a "write a review" dialog, and related products.
- **Cart (`/cart`)**: change quantities, remove items, clear the cart with a confirmation, a free-shipping progress bar, and an order summary.
- **Checkout (`/checkout`)**: a 4-step stepper:
  1. Shipping address, pre-filled from the profile
  2. Delivery method and notes
  3. Payment, with card number and expiry formatting and validation
  4. Review, accept terms and place the order

  Coupons are applied in the summary panel, and totals update live.

- **Wishlist (`/wishlist`)**: the saved products with add to cart and remove, and an empty state. Hearts on the product cards and the product page save products; the header shows how many.
- **Order page (`/orders/:id`)**: a success banner after checkout, items, totals, the shipping address, a status timeline, and cancelling the order.
- **Profile (`/profile`)**: tabs for personal details (including a birth date picker, a newsletter switch and a default address), order history in a searchable data table, and changing the password.
- **Dark mode**: a toggle in the app bar, remembered in `localStorage`.
- **Responsive layout**: a navigation drawer and collapsible filters on mobile.

### Admin (`/admin`)

- Stat cards for revenue, orders, products and customers
- A revenue sparkline for the last 7 days, and stock alerts
- **Products**: a searchable, sortable, paginated data table with row selection. Create or edit a product in a dialog (name, brand, category, tags, price, stock, discount slider, colour picker and live preview), delete one product, or delete several at once.
- **Orders**: filter by status, and change an order's status inline
- **Users**: lock or unlock customer accounts. Locking a user also logs them out.
- **Reset demo data**: restores the seed data

## Project structure

```
QA-Demo/
├── playwright/                 # Playwright framework
│   ├── tests/
│   │   ├── e2e/                # Browser tests, by feature
│   │   ├── api/                # API tests, without a browser
│   │   └── a11y/               # Accessibility tests (axe)
│   ├── pages/                  # Page objects
│   ├── components/             # Parts shared by pages: header, dialog, table...
│   ├── api/
│   │   ├── clients/            # API clients
│   │   └── schemas/            # Zod contracts of the responses
│   ├── fixtures/               # The one `test` object, with everything injected
│   ├── data/                   # Accounts, cards, coupons and builders
│   ├── setup/                  # Data reset and saved logins
│   ├── utils/                  # Selectors and helpers
│   └── config/                 # Typed access to .env values
├── playwright.config.ts
├── app/                        # Front end (Nuxt "app" directory)
│   ├── app.vue                 # Root component
│   ├── error.vue               # 403 / 404 / error page
│   ├── assets/main.css         # Small global styles
│   ├── components/             # Reusable components
│   │   ├── CatalogFilters.vue
│   │   ├── OrderStatusChip.vue
│   │   ├── PriceTag.vue
│   │   ├── ProductCard.vue
│   │   ├── ProductFormDialog.vue
│   │   ├── ProductImage.vue
│   │   └── StockChip.vue
│   ├── composables/            # Shared state and logic
│   │   ├── useAuth.ts          # Current user, login, logout, register
│   │   ├── useCart.ts          # Cart state, synced with /api/cart
│   │   └── useNotify.ts        # Toast notifications
│   ├── layouts/
│   │   ├── auth.vue            # Centred layout for login and register
│   │   └── default.vue         # App bar, drawer, footer, toasts
│   ├── middleware/
│   │   ├── auth.global.ts      # Sends logged-out users to /login
│   │   └── admin.ts            # Only lets admins in
│   ├── pages/                  # File-based routes
│   │   ├── index.vue           # Catalog
│   │   ├── login.vue
│   │   ├── register.vue
│   │   ├── cart.vue
│   │   ├── checkout.vue
│   │   ├── profile.vue
│   │   ├── products/[id].vue
│   │   ├── orders/[id].vue
│   │   └── admin/index.vue
│   ├── plugins/vuetify.ts      # Vuetify setup: themes and component defaults
│   └── utils/                  # Auto-imported helpers
│       ├── format.ts           # Prices, dates, icons, API error helpers
│       └── rules.ts            # Form validation rules
├── server/                     # REST API (Nitro)
│   ├── api/                    # One file per endpoint: <name>.<method>.ts
│   └── utils/
│       ├── db.ts               # In-memory store, auth helpers, cart builder
│       ├── seed.ts             # Seed users, products, categories, coupons
│       ├── schemas.ts          # Shared Zod schemas
│       ├── pricing.ts          # The test card that is always declined
│       └── orders.ts           # Order access and status helpers
├── shared/types/index.ts       # Types used by both the app and the API
├── shared/utils/               # Shipping, card and order rules used by both
├── test-utils/                 # Helpers for the unit tests (the tests sit next to the code)
├── .husky/                     # Git hooks (pre-commit, commit-msg, pre-push)
├── eslint.config.mjs
├── commitlint.config.mjs
├── public/favicon.svg
├── nuxt.config.ts
├── tsconfig.json
└── package.json
```

## REST API reference

Base URL: `http://localhost:3000/api`

### Authentication

`POST /api/auth/login` returns a `token` and also sets a `ts_token` cookie. A protected endpoint accepts either of these:

- the header `Authorization: Bearer <token>` (convenient for API tests), or
- the `ts_token` cookie (used by the browser).

### Errors

Errors are returned as JSON:

```json
{
  "statusCode": 422,
  "statusMessage": "Unprocessable Entity",
  "message": "Validation failed.",
  "data": { "errors": [{ "field": "email", "message": "Email is invalid" }] }
}
```

| Status | When it is returned                                                                              |
| ------ | ------------------------------------------------------------------------------------------------ |
| 400    | Bad request: an invalid id or query, an empty cart, or a wrong current password                  |
| 401    | Not logged in, or wrong credentials                                                              |
| 402    | The card was declined                                                                            |
| 403    | The user is logged in but is not an admin                                                        |
| 404    | The resource does not exist, or the order belongs to another user                                |
| 409    | Out of stock, a quantity limit, a duplicate email, or an order status change that is not allowed |
| 422    | Body validation failed. `data.errors` lists the problems per field.                              |
| 423    | The account is locked                                                                            |

### Endpoints

**Access**: 🌐 = public, 👤 = logged in, 🛡️ = admin only

| Method | Endpoint                     | Access | Description                                                                                                          |
| ------ | ---------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------- |
| GET    | `/health`                    | 🌐     | Health check                                                                                                         |
| POST   | `/test/reset`                | 🌐     | Restores the seed data and logs everyone out                                                                         |
| POST   | `/auth/login`                | 🌐     | `{ email, password }` → `{ token, user }`                                                                            |
| POST   | `/auth/register`             | 🌐     | `{ firstName, lastName, email, password }` → 201 `{ token, user }`                                                   |
| POST   | `/auth/logout`               | 🌐     | Ends the current session                                                                                             |
| GET    | `/auth/me`                   | 👤     | The current user                                                                                                     |
| GET    | `/categories`                | 🌐     | Categories with product counts                                                                                       |
| GET    | `/products`                  | 🌐     | List products (see the query parameters below)                                                                       |
| GET    | `/products/:id`              | 🌐     | One product, with `related` products                                                                                 |
| POST   | `/products`                  | 🛡️     | Create a product → 201                                                                                               |
| PUT    | `/products/:id`              | 🛡️     | Update a product (partial body allowed)                                                                              |
| DELETE | `/products/:id`              | 🛡️     | Delete a product → 204. It is also removed from every cart.                                                          |
| POST   | `/products/:id/reviews`      | 👤     | `{ rating: 1-5, comment }` → 201. Recalculates the rating.                                                           |
| GET    | `/cart`                      | 👤     | The current cart                                                                                                     |
| DELETE | `/cart`                      | 👤     | Empty the cart                                                                                                       |
| POST   | `/cart/items`                | 👤     | `{ productId, quantity? }`: adds to or increases a line → 201                                                        |
| PATCH  | `/cart/items/:productId`     | 👤     | `{ quantity }`: sets the quantity                                                                                    |
| DELETE | `/cart/items/:productId`     | 👤     | Remove a line                                                                                                        |
| GET    | `/wishlist`                  | 👤     | The wishlist, the last product added first                                                                           |
| POST   | `/wishlist/items`            | 👤     | `{ productId }`. Adding a product again changes nothing                                                              |
| DELETE | `/wishlist/items/:productId` | 👤     | Remove a product                                                                                                     |
| POST   | `/coupons/validate`          | 👤     | `{ code }` → the coupon, or 404                                                                                      |
| GET    | `/orders`                    | 👤     | A customer gets their own orders. An admin gets every order. `?status=` filters.                                     |
| POST   | `/orders`                    | 👤     | Places an order from the cart (body below) → 201                                                                     |
| GET    | `/orders/:id`                | 👤     | One order (404 if it belongs to someone else)                                                                        |
| POST   | `/orders/:id/cancel`         | 👤     | Cancel a `pending` or `paid` order                                                                                   |
| PATCH  | `/orders/:id/status`         | 🛡️     | `{ status }`. Allowed: `pending` → `paid` or `cancelled`, `paid` → `shipped` or `cancelled`, `shipped` → `delivered` |
| GET    | `/profile`                   | 👤     | The current user's profile                                                                                           |
| PUT    | `/profile`                   | 👤     | `{ firstName, lastName, phone?, birthDate?, newsletter?, address? }`                                                 |
| PUT    | `/profile/password`          | 👤     | `{ currentPassword, newPassword }`                                                                                   |
| GET    | `/admin/stats`               | 🛡️     | Numbers for the dashboard                                                                                            |
| GET    | `/admin/users`               | 🛡️     | All users, with their order counts                                                                                   |
| PATCH  | `/admin/users/:id/lock`      | 🛡️     | `{ locked: boolean }`                                                                                                |

#### `GET /api/products` query parameters

| Parameter               | Example        | Description                                                                              |
| ----------------------- | -------------- | ---------------------------------------------------------------------------------------- |
| `search`                | `gaming`       | Matches the name, brand, description and tags                                            |
| `category`              | `laptops`      | One of `laptops`, `desktops`, `monitors`, `components`, `peripherals`, `gaming`, `audio` |
| `brand`                 | `Voltix,Lumex` | One or more brands, separated by commas                                                  |
| `minPrice` / `maxPrice` | `100` / `500`  | Applied to the price after discount                                                      |
| `minRating`             | `4`            | 0 to 5                                                                                   |
| `inStock`               | `true`         | Only products that are in stock                                                          |
| `onSale`                | `true`         | Only discounted products                                                                 |
| `featured`              | `true`         | Only featured products                                                                   |
| `sort`                  | `price-asc`    | `featured` (the default), `price-asc`, `price-desc`, `rating`, `name` or `newest`        |
| `page` / `limit`        | `2` / `12`     | Pagination. `limit` can be at most 100.                                                  |

The response looks like this: `{ items, total, page, limit, totalPages, brands }`.

#### `POST /api/orders` body

```json
{
  "shippingAddress": {
    "fullName": "Casey Customer",
    "street": "42 Quality Street",
    "city": "Testville",
    "zip": "10001",
    "country": "United States",
    "phone": "+1 555 0123"
  },
  "deliveryMethod": "standard",
  "payment": {
    "cardholder": "Casey Customer",
    "cardNumber": "4242 4242 4242 4242",
    "expiry": "12/30",
    "cvc": "123"
  },
  "couponCode": "WELCOME10",
  "notes": "Leave at the door"
}
```

### Try it with curl

```bash
# Log in and keep the token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"customer@techstore.dev","password":"Customer123!"}' | jq -r .token)

# Add a product to the cart
curl -s -X POST http://localhost:3000/api/cart/items \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"productId": 21, "quantity": 2}'

# Reset all data
curl -s -X POST http://localhost:3000/api/test/reset
```

## Playwright tests

Everything for Playwright is in `playwright/`, with the settings in `playwright.config.ts`. `npm test` starts the app if needed and runs everything.

### Architecture

```mermaid
flowchart LR
  subgraph Specs["playwright/tests"]
    E2E[e2e]
    API[api]
    A11Y[a11y]
    PERF[performance]
  end
  subgraph Framework["playwright/"]
    FX["fixtures: the one test object"]
    PO["pages and components, with @step"]
    CL["API clients and Zod schemas"]
    DATA["data builders and accounts"]
    UT["selectors, matchers, network mocks, axe"]
  end
  SETUP["setup: reset data and save logins"] --> Specs
  Specs --> FX
  FX --> PO
  FX --> CL
  FX --> DATA
  PO --> UT
  PO -->|browser| APP[(TechStore app)]
  CL -->|HTTP| APP
```

### Test pyramid

| Level         | Tool                                     | Tests          | Where               |
| ------------- | ---------------------------------------- | -------------- | ------------------- |
| Unit          | Vitest                                   | 647            | next to the code    |
| API           | Playwright, no browser                   | 58             | `tests/api`         |
| End-to-end    | Playwright                               | 75 per project | `tests/e2e`         |
| Accessibility | Playwright and axe, light and dark theme | 48 per project | `tests/a11y`        |
| Performance   | Playwright, Web Vitals                   | 4, Chrome only | `tests/performance` |

### Projects

| Project   | What it does                                                                |
| --------- | --------------------------------------------------------------------------- |
| `reset`   | Restores the seed data through `POST /api/test/reset`                       |
| `setup`   | Logs in as admin and customer and saves the sessions in `playwright/.auth/` |
| `desktop` | Browser, accessibility and performance tests in Chrome                      |
| `mobile`  | The same tests on an iPhone 17 (WebKit)                                     |
| `api`     | API tests, without a browser                                                |

### How it is built

- **Page objects and components**: pages are put together from components such as the header, dialogs and tables, instead of inheriting from each other. Their actions carry a `@step` decorator, so the report shows them as steps.
- **Fixtures**: every spec imports one `test` with the page objects, API clients and data helpers injected. There is no `beforeEach`.
- **No selectors in specs**: an ESLint rule stops `locator()` and `getBy...()` calls in `playwright/tests`, so elements are only found in page objects.
- **Saved sessions**: `test.use(asAdmin)` and `test.use(asCustomer)` start a test logged in. Tests that change data use the `newCustomer` fixture, which registers their own account.
- **Data through the API**: `createProduct` and the API clients prepare the data, so tests run in parallel and do not depend on each other.
- **Contracts**: API clients check each response against a strict Zod schema.
- **Custom matchers**: `expect(locator).toHavePrice(89.99)` checks a price shown as `$89.99`.
- **Network mocks**: `failApi()` and `holdApi()` make the API fail or wait, to test error messages and loading placeholders.
- **Accessibility**: axe checks WCAG 2.1 A and AA in the light and the dark theme, with no exceptions.
- **Performance**: budgets for time to first byte, load, LCP and layout shift. They need the production build, so they run in CI or with `npm run test:performance` against a build.
- **Tags**: `@smoke`, `@critical`, `@regression` and `@performance`.

Each run resets the data of the app it runs against.

### Reports

| Report                                          | How to open it                                                      |
| ----------------------------------------------- | ------------------------------------------------------------------- |
| Playwright HTML report                          | `npm run test:report`                                               |
| Monocart report                                 | `npm run test:report:monocart`                                      |
| Code coverage of the app from the browser tests | `npm run test:e2e:coverage`, then the Monocart report (Chrome only) |
| Allure report                                   | `npm run test:report:allure`                                        |

Each local run starts with an empty Allure results folder.

In CI the results of all jobs and shards are merged into one report of each kind, kept as the artifacts `playwright-report`, `allure-report` and `monocart-report` of every run.

The report badges at the top of this README link to the latest reports on GitHub Pages. They work once the reports are published there: enable Pages (source: GitHub Actions; private repositories need a paid plan) and set the repository variable `PUBLISH_REPORT` to `true`. The site's start page is `https://undefined-username-error.github.io/QA-Demo/`.

### Continuous integration

GitHub Actions (`.github/workflows/`):

| Workflow         | When                          | What it does                                                                                                                        |
| ---------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `playwright.yml` | push to `main`, pull requests | lint, types and unit tests; API tests; `desktop` and `mobile` in two shards each; merged reports, QA documentation and GitHub Pages |
| `nightly.yml`    | every night                   | runs every test three times and fails on flaky tests (`npm run test:flaky`)                                                         |

CI tests the production build (`npm run build`), while local runs use the dev server.

## Unit tests

Unit tests run in [Vitest](https://vitest.dev), without a server or a browser.

Each test sits next to the code it covers, for example `PriceTag.test.ts` beside `PriceTag.vue`. The API handlers have one test file per folder. Nuxt ignores `*.test.ts` files, so they never end up in the app.

| Code                                                     | Environment         |
| -------------------------------------------------------- | ------------------- |
| `server/`, `shared/`, `app/utils/`                       | Node.js             |
| `app/components/`, `app/composables/`, `app/middleware/` | Nuxt with happy-dom |

API handlers are called in memory through h3 with the same file-based routing as the app (`test-utils/server/api.ts`), and the in-memory database is reset before each test. Pages and layouts are left to the Playwright tests.

`npm run test:coverage` fails below these thresholds:

| Code                                     | Minimum |
| ---------------------------------------- | ------- |
| `server/`, `shared/utils/`, `app/utils/` | 95%     |
| `app/composables/`, `app/middleware/`    | 90%     |
| `app/components/`                        | 80%     |

## QA documentation

Manual QA artifacts for the **Checkout with coupon** feature are in [`docs/qa/`](docs/qa/README.md): feature spec, acceptance criteria in Gherkin, risk analysis, test plan, test design, checklist, traceability matrix to the automated tests, bug reports and a test summary report.

They are also published as web pages with the test reports: [QA documentation on GitHub Pages](https://undefined-username-error.github.io/QA-Demo/docs/). The pages are built by `scripts/build-docs.mjs` (`npm run docs:build` writes them to `site/docs`).

## Code quality and git hooks

| Tool                              | What it does                                                                                                                                                                                                                                                                |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Prettier** (`.prettierrc.json`) | Formats the code: no semicolons (except in Playwright code and unit tests), single quotes, 120 characters per line                                                                                                                                                          |
| **ESLint** (`eslint.config.mjs`)  | Nuxt's recommended rules for Vue and TypeScript (via `@nuxt/eslint`). `@vitest/eslint-plugin` checks the unit tests. For `playwright/`, `eslint-plugin-playwright` adds rules that catch focused tests, missing `await`s, fixed waits and assertions that aren't web-first. |
| **Husky + lint-staged**           | Before each commit, runs Prettier and then ESLint on the staged files only                                                                                                                                                                                                  |
| **commitlint**                    | Checks that commit messages follow [Conventional Commits](https://www.conventionalcommits.org), e.g. `feat: add wishlist` or `test(api): cover login`                                                                                                                       |
| **Checks on push**                | Before each push, runs `npm run typecheck` and `npm run test:unit`. The e2e and API tests are not run.                                                                                                                                                                      |
| **EditorConfig**                  | Shared editor settings: 2 spaces, LF line endings, UTF-8                                                                                                                                                                                                                    |

The hooks live in `.husky/` and are installed by `npm install` (through the `prepare` script).

## Testability conventions

These choices keep the test suite stable and easy to read:

- **`data-testid` on every interactive element and key piece of text**, for example `login-email`, `add-to-cart`, `cart-item-21`, `checkout-total`. Vuetify passes the attribute to the component's root element, so you reach the native input with `getByTestId('login-email').locator('input')`, or use `getByLabel('Email')`.
- **Accessible names**: icon-only buttons have an `aria-label`, and inputs have labels, so role-based locators such as `getByRole('button', { name: 'Cart' })` work too.
- **Deterministic data**: fixed seed data, fixed SKUs (`TS-LAP-0001`), and order ids in sequence (`ORD-1001`, `ORD-1002`, ...).
- **Reset endpoint**: `POST /api/test/reset` restores everything, so each test or worker can start clean.
- **Two ways to authenticate**: a Bearer token for API tests, and a cookie for UI tests. You can log in through the API and reuse the session in the browser.
- **State in the URL**: catalog filters, sorting, pagination and profile tabs are all in the query string, so a test can open any state directly.
- **No external images or network calls**: product images are gradients with icons, which keeps the app offline-friendly.
- **Readable API errors**: a consistent JSON format, with per-field validation messages.

## Vuetify components used

The app uses about 70 Vuetify components, including:

`v-app`, `v-app-bar`, `v-app-bar-nav-icon`, `v-navigation-drawer`, `v-main`, `v-footer`, `v-container`, `v-row`, `v-col`, `v-spacer`, `v-sheet`, `v-card` (and its sub-components), `v-toolbar`, `v-btn`, `v-btn-toggle`, `v-icon`, `v-avatar`, `v-badge`, `v-chip`, `v-chip-group`, `v-slide-group`, `v-menu`, `v-list`, `v-tooltip`, `v-dialog`, `v-snackbar-queue`, `v-alert`, `v-banner`, `v-empty-state`, `v-skeleton-loader`, `v-progress-linear`, `v-form`, `v-input`, `v-text-field`, `v-textarea`, `v-select`, `v-autocomplete`, `v-combobox`, `v-checkbox`, `v-radio-group`, `v-radio`, `v-switch`, `v-slider`, `v-range-slider`, `v-rating`, `v-number-input`, `v-date-input`, `v-color-picker`, `v-carousel`, `v-breadcrumbs`, `v-tabs`, `v-tabs-window`, `v-expansion-panels`, `v-stepper`, `v-timeline`, `v-table`, `v-data-table`, `v-pagination`, `v-sparkline`, `v-divider`, `v-expand-transition`.

See the full list in the [Vuetify docs](https://vuetifyjs.com/en/components/all/).
