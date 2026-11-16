# Phone_Sniffer_Project_WebDev
This is a group assignment/project, developed by Jake Lynam and Jack Dalton of Tu857 y/3. The project is an interactable phone review website that gives user information on phones and gives them options on where to buy.


## Current frontend
The project now uses React with Vite for the frontend of the website.

The React application is lcoated in the `client/` directory:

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
    data/
      phones.js
```
The frontend currently uses sample phone data while the backend API and database are being developed. The sample phones are defined in `clients/src/data/phones.js`.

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
routes/
  users.js
  auth.js
```
The Express server in `server.js` serves the React production build and provides the API. The database connection is set up in `db/pool.js` using `pg`, and the tables and sample data are created by `db/schema.sql` and `db/seed.sql`.

API routes:
- `GET /api/phones`: returns the phones from the database
- `POST /api/users`: creates a new user account
- `GET /api/users/:id`: returns a user's details
- `PUT /api/users/:id`: updates a user's display name
- `DELETE /api/users/:id`: deletes a user account
- `POST /api/auth/login`: logs a user in


## Database setup (PostgreSQL)
1. In pgadmin create a database called "phone_sniffer"
2. Run both db/schema.sql and db/seed.sql in the query tool of the database
3. Check if the tables where created
4. Copy the ".env" file from .env.example and replace "YOUR_PASSWORD" with your database password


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

This startes the Vite development sever, normally at:
```http://localhost:5173```

To build and run the integrated website through Express:
```npm start```

This can be found noramlly at:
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
- Connected Express to sevre the React production build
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


### In Progress
- Server-side sessions (protecting the API routes so only the logged-in user can change their own account)
- Persistent favourites
- External REST API integration
- Search filters, sorting, and pagination
- Production sercurity and deployment configuration

