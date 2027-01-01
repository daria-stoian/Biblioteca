# BiblioWeb

[![CI](https://github.com/daria-stoian/Biblioteca/actions/workflows/ci.yml/badge.svg)](https://github.com/daria-stoian/Biblioteca/actions/workflows/ci.yml)

A web application for managing a library: book catalog, loans, reviews, events and administration.

The repository contains two versions of the same application:

| Folder            | Version         | Technologies                                                  |
| ----------------- | --------------- | ------------------------------------------------------------- |
| `version-dotnet/` | 1.0             | ASP.NET Core MVC, Entity Framework Core, SQL Server, Identity |
| `server/`         | 2.0 – REST API  | Node.js 22, Express 5, Prisma 6, PostgreSQL 17, JWT, Swagger  |
| `client/`         | 2.0 – front end | React 19, React Router, Vite                                  |

## Features (version 2.0)

**Visitor**

- home page with recommendations: top-rated, most borrowed and newest books
- catalog with search, category filter and pagination; pages for books and authors
- library events; contact form
- sign-up and sign-in

**Reader**

- borrowing, renewing and returning books, with a 14-day loan period and a computed late fee
- reading a book's PDF while the loan is active
- reviews (a 1–5 rating and a comment, after borrowing the book)
- wishlist
- event reservations, with cancellation
- profile: personal details, photo, password change

**Administrator**

- books, authors and categories (create, edit, delete), with cover and PDF uploads
- all loans, with a computed status (active, overdue, returned)
- events, with the number of reserved seats
- messages received through the contact form

## Quick start (Docker)

All you need is [Docker Desktop](https://www.docker.com/products/docker-desktop/).

1. Copy `.env.example` to `.env` (in the project root) and fill in the passwords and `JWT_SECRET`. A key can be generated with:
   ```
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
2. On Windows: double-click **`start.bat`**. Otherwise:
   ```
   docker compose up -d --build
   ```
3. The application opens at **http://localhost:8080**.

On the first start, the tables, the administrator account (`ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`), a demo catalog and a few events are created automatically. A reader account can be created from the **Cont nou** (sign-up) page.

To stop: `stop.bat` or `docker compose stop`. Data and uploaded files are kept in Docker volumes (`docker compose down -v` deletes them).

## Development

The database runs in Docker, while the server and the front end run locally with automatic reload.

```
docker compose up -d db

cd server
copy .env.example .env       (once; same values as the .env in the root)
npm install
npm run db:migrate
npm run db:seed
npm run dev                  → http://localhost:3000

cd client
npm install
npm run dev                  → http://localhost:5173
```

Vite forwards `/api`, `/coperti` and `/poze-profil` requests to the server (see `client/vite.config.js`); in Docker, nginx does the same (`client/nginx.conf`).

## Quality

- **Prettier**: the same formatting in server and client (`.prettierrc.json`)
- **ESLint**: checks the React code
- **Tests**: the loan rules (due date, renewal, late fees), with `node --test`
- **GitHub Actions**: on every push and pull request to `main`, checks the server's formatting and tests and the client's formatting, linting and build, then builds the Docker images

## API

Interactive documentation is available at http://localhost:3000/api/docs (Swagger). The `postman/` folder contains the **BiblioWeb.postman_collection.json** collection with all routes:

1. Import it into Postman (Import → the JSON file).
2. In the collection's **Variables** tab, fill in `adminParola` (the administrator password).
3. Run **Login administrator** and **Înregistrare cititor** (reader sign-up); the tokens are saved automatically and used by all other requests.

## Security

- passwords are stored only as bcrypt hashes; authentication uses JWT
- `.env` files are not committed to Git
- uploaded files get server-generated names, and their type is checked by content, not by extension
- PDFs are not public: they can only be read through the API, with an active loan

## Version 2.0 structure

```
server/
  prisma/          database schema, migrations, seed
  src/
    routes/        routes and Swagger documentation
    controllers/   read the request and send the response
    services/      business rules and database access
    middleware/    authentication, file uploads, error handling
  test/
client/
  src/
    pagini/        application pages (admin/ for administration)
    componente/    reusable components (header, covers, pagination...)
    auth/          authentication context and protected routes
    api.js         all requests to the server
postman/           Postman collection
docker-compose.yml database, API and front end
```

## Running version 1.0

Open `version-dotnet/Biblioteca.slnx` in Visual Studio and start the project (requires SQL Server LocalDB), or run from `version-dotnet/Biblioteca`:

```
dotnet run --launch-profile https
```

The application starts at https://localhost:7015.