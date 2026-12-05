# Shree-Ram-Mobile

Full-stack website and Admin Panel for **Shree Ram Mobile Shop (श्री राम मोबाईल शॉप)** — Grahak Seva Kendra, Mobile Store & Chip-Level Repairing Center in Nawa Bazar, Palamu, Jharkhand – 822113.

## Features
- **Mobile Store & Accessories Catalog**: Searchable and filterable catalog of 5G/4G smartphones (Vivo, Oppo, Redmi, POCO, Realme, Tecno, Itel, Motorola), keypad feature phones (Itel, Lava, Nokia, Micromax), and mobile accessories/gadgets.
- **Chip-Level Repairing Lab**: Online repair ticket booking with auto-generated tracking codes (`SRM-Rxxx`).
- **Grahak Seva Kendra (CSC) & Print Studio**: Online application requests (`SRM-Cxxx`) for Aadhaar, PAN, Voter ID, Ayushman Bharat, Caste/Domicile/Income/Birth/Death certificates, Driving Licence, urgent passport photos, Xerox, lamination, and exam/scholarship forms.
- **Banking, Money Transfer & Airtel 5G MNP Kendra**: AEPS biometric cash withdrawal, Micro ATM, DMT, utility bill payments, Airtel 5G Plus MNP, SIM activation, and mobile/DTH recharges.
- **Live Status Tracker**: Track repair tickets or CSC applications by ticket/reference code or phone number.
- **Admin Panel (`/admin`)**: Protected owner dashboard with Netlify Identity sign-in, password recovery, and management for inventory, repair tickets, CSC applications, inquiries, services, and store settings.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Express 5 on Netlify Server, with Netlify Database (Postgres) and Drizzle ORM

## Getting Started
```bash
npm install
npm run dev
```
Run locally with Node.js 24 and the Netlify CLI. Test hosted Identity sign-in on a deployed site, not on the local development server.

To provision the first administrator, invite the account from the site's Identity section in Netlify. After the recipient accepts the invitation and sets a password, assign the `admin` role to that Identity account. The previous local SQLite password does not transfer.

After signing in by email, open **Settings → Admin Username** to choose an optional username. Sign in with either the username or the email and the same password. Password recovery still uses the email address.
