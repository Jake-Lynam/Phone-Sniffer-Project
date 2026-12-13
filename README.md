# Phone_Sniffer_Project_WebDev
This is a group assignment/project, developed by Jake Lynam and Jack Dalton of Tu857 y/3. The project is an interactable phone review website that gives user information on phones and gives them options on where to buy.


## Current frontend
The project now uses React with Vite for the frontend of the website.

The React application is located in the `client/` directory:

```text
client/
  index.html
  src/
    App.jsx
    main.jsx
    styles.css
    components/
      Layout.jsx
      PhoneCard.jsx
    api.js
```
The frontend loads all of its data from the Express API (see `client/src/api.js`). Search filters are kept in the address bar, e.g. `/?q=pixel&sort=price_asc`.

## Current backend 
The project uses Node.js with Express for the backend of the website, and a PostgreSQL database.

The backend files are located in the root directory and the `db/` directory:

```
server.js
.env.example
db/
  pool.js
  schema.sql
  seed.sql
  phoneQueries.js
middleware/
  requireLogin.js
  rateLimits.js
routes/
  auth.js
  favourites.js
  phones.js
  users.js
utils/
  startSession.js
```
The Express server in `server.js` serves the React production build and provides the API. The database connection is set up in `db/pool.js` using `pg`, and the tables and sample data are created by `db/schema.sql` and `db/seed.sql`.

## Public vs private areas
Logging in starts a server-side session (`express-session`). The browser only gets a signed, HttpOnly `connect.sid` cookie; the user's id is kept on the server in `req.session.userId`.

Private routes are protected on the **server** by `middleware/requireLogin.js`. Without a session they return `401 Unauthorized`, so they can't be reached by typing the address into the browser (hiding buttons is not relied on). Private routes always use the id from the session, never an id from the URL, so users can only see and change their own data.

**Public API routes** (no login needed):
- `GET /api/phones`: search and filter phones. Optional query parameters: `q` (brand/model text), `brand`, `os`, `maxPrice`, `minRam`, `minStorage`, `sort` (`score`, `price_asc`, `price_desc`, `newest`, `name`)
- `GET /api/phones/brands`: list of brands for the filter
- `GET /api/phones/:id`: one phone with its retailer offers and reviews
- `POST /api/users`: register a new account (also logs in)
- `POST /api/auth/login`: log in (starts the session)
- `POST /api/auth/logout`: log out (destroys the session)

**Private API routes** (logged in only, otherwise `401`):
- `GET /api/favourites`: my favourite phones
- `POST /api/favourites`: add a favourite, body `{ "phoneId": 5 }`
- `DELETE /api/favourites/:phoneId`: remove a favourite
- `GET /api/users/me`: my account details
- `PUT /api/users/me`: change my display name
- `DELETE /api/users/me`: delete my account (and log out)

On the website, Home, Compare and phone details are public. Favourites and Profile are private: logged-out visitors are sent to Log in, then brought back afterwards.

Test accounts from `seed.sql` (password `Password123!`): `alice@example.com`, `bob@example.com`, `ciara@example.com`.

## Security
- **Passwords** are hashed with bcrypt (10 salt rounds); the hash is never sent to the browser.
- **SQL injection**: every query uses `$1, $2` placeholders, and the search `sort` option is picked from a fixed list, never raw SQL.
- **Sessions**: the cookie is signed, `HttpOnly` (JavaScript can't read it), `SameSite=lax` (helps against CSRF) and `Secure` in production. The session id is regenerated on login to prevent session fixation.
- **Server-side validation** of every form field (email format, password length, name length, ids), not just in the browser.
- **Rate limiting** (`middleware/rateLimits.js`, `express-rate-limit`): 10 wrong passwords per 15 minutes and 5 new accounts per hour per IP address, otherwise `429 Too Many Requests`.
- **Security headers** (`helmet`): a Content Security Policy (only the site's own scripts can run, limiting XSS), no framing by other sites (clickjacking), `nosniff`, and the `X-Powered-By` header is removed.
- **Request size limit**: JSON bodies over 10kb are rejected (`413`), and errors are sent back as JSON without stack traces.
- **Secrets** (`DATABASE_URL`, `SESSION_SECRET`) live in `.env`, which is git-ignored.


## Database setup (PostgreSQL)
1. In pgadmin create a database called "phone_sniffer"
2. Run both db/schema.sql and db/seed.sql in the query tool of the database
3. Check that the tables were created
4. Create a ".env" file by copying .env.example, replace "YOUR_PASSWORD" with your database password and set `SESSION_SECRET` to a long random string


## Running the Project

Install the dependencies:
```
npm install
cd client
npm install
cd ..
```

To run the React frontend during development
```npm run dev```

To run the Express API alongside it (in a second terminal):
```npm run dev:server```


Test the database connection at:
```http://localhost:3000/api/phones```

This starts the Vite development server, normally at:
```http://localhost:5173```

To build and run the integrated website through Express:
```npm start```

This can be found normally at:
```http://localhost:3000```

## Current development status
### Completed
- Created a React/Vite frontend
- Added pages for:
    - homepage
    - phone comparison
    - phone details
    - login
    - sign up
    - profile
- Added reusable phone card components
- Connected Express to serve the React production build
- Added client-side routing for the main pages

12/11/2026
- Created the PostgreSQL database with 7 tables (users, brands, phones, retailers, offers, favourites, reviews)
- Added `db/schema.sql` and `db/seed.sql` to create and populate the database
- Connected Express to PostgreSQL using `db/pool.js` and a `.env` file
- Added the first API endpoint: `GET /api/phones`

16/11/2026
- Added a Vite proxy so the React dev server (port 5173) can reach the Express API (port 3000)
- Added full CRUD for user accounts, all triggered from the frontend:
    - Create: Register form saves a new user (`POST /api/users`)
    - Read: Profile page loads the user's details from the database (`GET /api/users/:id`)
    - Update: Profile page "Edit name" changes the display name (`PUT /api/users/:id`)
    - Delete: Profile page "Delete account" removes the user (`DELETE /api/users/:id`)
- Passwords are hashed with bcrypt before being stored
- Added login that checks the email and password against the database (`POST /api/auth/login`)
- Profile page is only available to logged-in users; logged-out users are redirected to Log in
- Navigation shows "Profile" when logged in and "Log in" when logged out
- The logged-in user stays logged in after a page refresh (saved in the browser)
- Added success and error messages to the Register, Log in and Profile pages


30/11/2026
- Added server-side sessions with `express-session` (log in, log out, register logs you in)
- Added `requireLogin` middleware: private API routes return 401 when not logged in
- Account routes changed from `/api/users/:id` to `/api/users/me`, so users can only read, edit or delete their own account
- Favourites are saved in the database (`GET`/`POST`/`DELETE /api/favourites`)
- Public phone search with filters and sorting (`GET /api/phones`), phone details with retailer offers and reviews (`GET /api/phones/:id`)
- Frontend now uses the database through the API instead of sample data; Favourites and Profile pages are private
- Compare page lets you pick any two phones

05/12/2026
- Added security headers with `helmet` and a request size limit
- Added rate limiting on log in and register (`middleware/rateLimits.js`)
- API errors (bad JSON, request too large) are returned as JSON

06/12/2026
added rest API FrankFurter, https://frankfurter.dev/
It is a live euro exchange rate converter from the
european central bank. Shows the phone rpices in pound and
dollar.

Uploaded proper images for each phone on the site

Fixed the issue with the dark mode converter, ensuring the 
website looks good when the user switches

### Notes
- Reviews are seed data: they are shown on the phone details page and used for the average rating, but writing reviews is not part of this version


