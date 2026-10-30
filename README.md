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
- Database and seed data created

### In Progress
- Authenication and sessions
- Profile Management
- Persistent favourites
- External REST API integration
- Search filters, sorting, and pagination
- Production sercurity and deployment configuration

