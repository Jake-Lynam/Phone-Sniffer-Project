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

```text
server.js
.env.example
db/
  pool.js
  schema.sql
  seed.sql
```
The Express server in `server.js` serves the React production build and provides the API. There is currently one API route, `GET /api/phones`, which returns the phones from the database. The database connection is set up in `db/pool.js` using `pg`, and the tables and sample data are created by `db/schema.sql` and `db/seed.sql`.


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
```node server.js```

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
- Created the PostgreSQL database with 7 tables (users, brands, phones, retailers, offers, favourites, reviews)
- Added `db/schema.sql` and `db/seed.sql` to create and populate the database
- Connected Express to PostgreSQL using `db/pool.js` and a `.env` file
- Added the first API endpoint: `GET /api/phones`

### In Progress
- Authenication and sessions
- Profile Management
- Persistent favourites
- External REST API integration
- Search filters, sorting, and pagination
- Production sercurity and deployment configuration

