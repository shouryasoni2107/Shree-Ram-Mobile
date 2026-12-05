# Shree-Ram-Mobile

Full-stack website and Admin Panel for **Shree Ram Mobile Shop (श्री राम मोबाईल शॉप)** — Grahak Seva Kendra, Mobile Store & Chip-Level Repairing Center in Nawa Bazar, Palamu, Jharkhand – 822113.

## Features
- **Mobile Store & Accessories Catalog**: Searchable and filterable catalog of 5G/4G smartphones (Vivo, Oppo, Redmi, POCO, Realme, Tecno, Itel, Motorola), keypad feature phones (Itel, Lava, Nokia, Micromax), and mobile accessories/gadgets.
- **Chip-Level Repairing Lab**: Online repair ticket booking with auto-generated tracking codes (`SRM-Rxxx`).
- **Grahak Seva Kendra (CSC) & Print Studio**: Online application requests (`SRM-Cxxx`) for Aadhaar, PAN, Voter ID, Ayushman Bharat, Caste/Domicile/Income/Birth/Death certificates, Driving Licence, urgent passport photos, Xerox, lamination, and exam/scholarship forms.
- **Banking, Money Transfer & Airtel 5G MNP Kendra**: AEPS biometric cash withdrawal, Micro ATM, DMT, utility bill payments, Airtel 5G Plus MNP, SIM activation, and mobile/DTH recharges.
- **Live Status Tracker**: Track repair tickets or CSC applications by ticket/reference code or phone number.
- **Admin Panel (`/#admin`)**: Protected owner dashboard (`scrypt` + HMAC auth) with full CRUD for inventory, repair tickets, CSC applications, customer inquiries/MNP leads, service catalog, and live store settings.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js, Express 5, SQLite (`node:sqlite`)

## Getting Started
```bash
npm install
npm run build
npm start
```
Then open `http://localhost:3000` (Admin Panel at `http://localhost:3000/#admin`).
