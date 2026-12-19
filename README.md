# ShopEZ — MERN E-Commerce & Inventory System

- `client/` — React 19 + Vite 8 + Tailwind 3 (port 5173)
- `server/` — Express 5 + Mongoose 9 + MongoDB (port 5000)

Requires Node.js >= 20.19 (Vite 8 requirement).

## Setup
```bash
# 1. Database (pick one)
docker compose up -d                 # local MongoDB 8 in Docker
#   or install MongoDB Community locally
#   or use MongoDB Atlas: put its connection string in server/.env as MONGO_URI

# 2. Install packages
npm run install:all

# 3. Environment
cp server/.env.example server/.env   # edit MONGO_URI / JWT_SECRET if needed
cp client/.env.example client/.env

# 4. Load demo data (users, products, orders...)
npm run seed

# 5. Run (two terminals)
npm run dev:server
npm run dev:client
```
Open http://localhost:5173. Run `npm test` to execute the API tests
(uses the `shopez_test` database, or `MONGO_URI_TEST`).

Demo logins are created by `server/seed.js`.

Demo logins (password `password123`): admin@shopez.com, seller@shopez.com, customer@shopez.com, delivery@shopez.com
