Phone Sniffer - Web Development and Deployment pair project (TU857)
Jake Lynam and Jack Dalton
GitHub repository: LynamJake/Phone_Sniffer_Project_WebDev

Submission contents
- Code: server.js, routes/, middleware/, services/, utils/, db/ (Express API)
  and client/src/ (React frontend). node_modules is not included.
- Deployment folder: this whole app folder. client/dist/ is the production
  build of the React site that Express serves (npm start rebuilds it).
- Database dump: db/schema.sql (creates the tables) and db/seed.sql
  (populates them with sample data).

Requirements
- Node.js 20 or newer (npm included)
- PostgreSQL
- Internet access for the live exchange rates (GET /api/rates uses the
  free Frankfurter API, no key needed). The rest of the site works without it.

1. Database
   - Create a database called phone_sniffer (e.g. in pgAdmin).
   - Run db/schema.sql and then db/seed.sql in that database.
     (seed.sql adds 20 phones, 5 retailers, offers, reviews and 3 test users.)
   - Test accounts: alice@example.com, bob@example.com, ciara@example.com
     password for all three: Password123!

2. Configuration
   - Copy .env.example to .env
   - Set DATABASE_URL to your PostgreSQL connection
       e.g. postgres://postgres:YOUR_PASSWORD@localhost:5432/phone_sniffer
   - Set SESSION_SECRET to a long random string
   - PORT defaults to 3000

3. Install
   npm install
   npm --prefix client install

4. Run
   Production (builds the React site and serves it with the API from Express):
     npm start
     open http://localhost:3000

   Development (two terminals):
     npm run dev:server     (Express API on port 3000)
     npm run dev            (Vite/React on port 5173, /api is proxied to 3000)
     open http://localhost:5173

Public vs private
- Public (no login): phone search and filters, phone details, compare,
  GET /api/phones, GET /api/phones/brands, GET /api/phones/:id,
  GET /api/rates (EUR to GBP/USD exchange rates),
  POST /api/users (register), POST /api/auth/login, POST /api/auth/logout
- Private (login required, server returns 401 otherwise):
  GET/POST /api/favourites, DELETE /api/favourites/:phoneId,
  GET/PUT/DELETE /api/users/me

Security
- Passwords hashed with bcrypt; parameterised SQL queries; server-side validation.
- Signed HttpOnly SameSite session cookie, regenerated on login.
- helmet security headers (Content Security Policy, no framing, nosniff).
- Rate limiting: 10 wrong passwords per 15 minutes and 5 new accounts per hour
  per IP address (429 Too Many Requests). The limits are kept in memory, so
  restarting the server resets them if you get locked out while testing.
- JSON request bodies are limited to 10kb.

Notes
- Reviews are seed data shown on the phone details page and used for ratings.
- If npm warns about bcrypt install scripts, run: npm rebuild bcrypt
