# Treasury & Ledger Dashboard

This project is a front-end Treasury and Ledger dashboard built as part of the BlueOcean React UI assignment. The application demonstrates how a modern financial operations interface could be structured using React, TypeScript, and reusable UI components, while consuming public APIs and mock datasets without requiring a backend.

## Environment Notes
* No environment variables are required.
* No backend services are needed to run the project.
* Public FX data is fetched directly from the Frankfurter API.
* All other datasets are consumed from local mock JSON files.

## Known Limitations
* Reconciliation, invoice, and matching actions are simulated on the frontend only.
* Market indicators are mock data only.
* **Settings** and **Reports** pages are intentionally non-functional per assignment scope.

## Assumptions
* Network access is available for public FX API calls.
* API rate limits are minimal and acceptable for demo usage.
* Mock datasets represent backend responses in a production environment.

---

## Technology Stack

### Frontend Framework
* **React** with **TypeScript**

### Routing
* **React Router**

### Styling and UI
* **Tailwind CSS**
* Reusable component system with cards, tables, badges, skeleton loaders, and headers.

### Data Handling
* **Public financial API** for live FX data.
* **Local mock JSON files** for ledger, bank, invoices, reconciliation, and market indicators.
* In-memory and local state simulation for user actions.

---

## Application Structure

The application is organized around the following primary pages, each mapped to a real-world treasury workflow.

### 1. Overview Page
The Overview page acts as a high-level financial snapshot. It provides a quick entry point into the rest of the system and visually sets the context for treasury operations.
* **Key characteristics:** Summary-driven layout, non-interactive high-level metrics, designed as a landing dashboard.

### 2. Cashflow Forecast Page
The Forecast page visualizes projected cash movements over time using provided mock time-series data.
* **Key features:** Time-based cashflow visualization, clear separation between historical and projected values, skeleton loading states to simulate asynchronous data fetching.

### 3. Invoices Page
The Invoices page displays issued and received invoices using mock invoice data.
* **Key features:** Sortable and structured invoice table, status indicators for invoice state, clear separation of amounts, currencies, and counterparties.

### 4. Reconciliation Page
The Reconciliation page simulates the process of matching bank transactions with internal ledger entries.
* **Key features:**
    * Two-table layout showing bank transactions and ledger entries side-by-side.
    * Selectable rows with visual highlighting.
    * Match review panel to confirm or undo matches.
    * Tolerance and date range filters.
    * Local in-memory state to simulate matching and unmatching behavior.

### 5. FX and Markets Page
The FX and Markets page demonstrates integration with a real public financial API alongside mock market data.

**FX Rates**
* FX rates are fetched from the [Frankfurter public API](https://api.frankfurter.dev).
* All available currencies returned by the API are displayed in a sortable table.
* **Key features:**
    * Dynamic base currency selection.
    * Amount conversion per currency.
    * Search and sort by currency, rate, or source.
    * Clear labeling of data source per currency (API sourced currencies labeled as **API**, Snapshot filled currencies labeled as **Mock**).
    * Rates date displayed for transparency.

**Market Indicators**
* Market indicators are loaded entirely from a provided mock JSON file.
* **Key features:** Separate tables for stocks and crypto assets, price and percentage change indicators.

---

## Screenshots

### Overview
<img src="screenshots/overview.png" width="800" />

### Cashflow Forecast
<img src="screenshots/cashflow-forecast.png" width="800" />

### Invoice
<img src="screenshots/invoice.png" width="800" />

### Reconciliation
<img src="screenshots/reconciliation.png" width="800" />


## Data Sources

### Public API
* **Frankfurter FX API:** `https://api.frankfurter.dev`

### Mock Data Files
* Exchange rates snapshot
* Bank transactions
* Ledger entries
* Invoices
* Market indicators

*All mock data is consumed directly from static JSON files as required by the assignment.*

---

## State Management and Simulation

No backend services are used. The following behaviors are simulated on the frontend:
* Reconciliation matching and unmatching.
* Filtering and searching across tables.
* Optimistic UI updates.
* Skeleton loaders for async behavior.

## Non-Implemented Sections
* **Settings** and **Reports** are intentionally present only as sidebar entries.
* No UI or logic is implemented for these sections, as allowed by the assignment scope.

## Production Considerations
In a real production system:
* FX rates would be cached server-side.
* Market indicators would be pulled from live providers.
* Reconciliation state would persist in a database.
* Invoice actions would trigger backend workflows.

## Summary
This submission demonstrates a clean component-driven architecture, practical financial UI patterns, real API consumption, clear labeling of data sources, and robust handling of loading and empty states. All required sections of the BlueOcean React UI assignment have been implemented and documented.

<br />

---

# Welcome to React Router!

A modern, production-ready template for building full-stack React applications using React Router.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/remix-run/react-router-templates/tree/main/default)

## Features

- 🚀 Server-side rendering
- ⚡️ Hot Module Replacement (HMR)
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎉 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.
