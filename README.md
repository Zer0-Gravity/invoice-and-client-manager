# Mercurio

Mercurio is a full-stack web application designed to simplify financial tracking for freelancers or small business owners. Other than basic Client and Invoice management, Mercurio also offers automatic data aggregation and interactive yearly revenue charts and reports. Mercurio also has a demo mode where users can try using the app without creating an account, and later those anonymous data are automatically transferred when user creating new account under the demo mode

[Live Demo](https://mercurio-invoces-clients.vercel.app/)

## Features
- Create clients
- Create invoices
- Dashboard analytics
- Demo mode

## Screenshots
| Dashboard | Clients | Invoices | Creating Invoice | 
|------|--------|----------|---------|
| ![](public/Demo/Dashboard.png) | ![](public/Demo/Clients.png) | ![](public/Demo/Invoices.png) |![](public/Demo/Create-Invoices.png)

## Tech Stack
- **Frameworks:** Next.Js, Typescript
- **Styling:** tailwind.css 
- **Backend:** Next.Js
- **Database:** PostgreSQL, Neon Database
- **ORM:** Prisma
- **Auth:** Better Auth

## Getting Started

### Installation
git clone https://github.com/Zer0-Gravity/invoice-and-client-manager
pnpm install
pnpm dev

## What I Learned
- I am learning how to set up proper demo mode using a better auth anonymous plugin.
- Learning to do data grouping, querying, and filtering. And render it into a more comprehensive dashboard for user analytics
- Learning how to properly upload an image into cloud-based media storage using Cloudinary.
- Facing a technical hurdle on how to display the total revenue based on the user's currency and their exchange rates. Settled on using the [Frankfurter Api](https://frankfurter.dev/) to get the real-time exchange rate data

## Roadmap
- [x] Login and Register system
- [x] Dark and Light mode
- [x] CRUD Clients and Invoice
- [x] Upload image to Cloudinary
- [x] Data Aggregation and Dashboard reporting
- [x] Demo mode using Better Auth isAnonymous plugin

## Contact
Ahmad Muslikhul Imam · [Email](muslikhulimam878@@gmail.com)
