# APROJUMAP — Organization Activities Website

A responsive public website for APROJUMAP, built with **React + Vite + Bootstrap 5**, **Node.js + Express**, and **MySQL**.

Visitors can browse the organization's activities and read updates. Only an authenticated administrator can create, edit, or delete publications and upload activity photos.

## Features

- **Bootstrap 5 interface** with the original green/orange identity (`frontend/src/theme.css`)
- Public pages (French): Home, **Qui sommes-nous** (`/about`), Activities, **Contact** (`/contact`)
- Public contact details (e-mail, phone, and office address) are managed from the admin dashboard’s **Settings** tab and saved in MySQL.
- Contact form that stores messages in MySQL; the admin reads them in the **Messages** tab
- **Admin password reset stored in the database**: "Forgot your password?" link, one-time token (hashed, 30 minutes), plus the **Settings** tab to change the password and public website contact details while signed in

- Responsive home page with APROJUMAP logo and organization introduction
- Public activity/news feed with search and category filtering
- Activity detail view
- Admin sign-in
- Admin dashboard with publication counts and management tools
- Create, edit, publish/unpublish, and delete activity posts
- Multiple image uploads per post
- MySQL persistence; uploaded images are stored on the server under `backend/uploads`
- JWT authentication and bcrypt password hashing
- Admin-only API authorization (hiding admin buttons in React is not the security boundary; the API checks the role)

## Requirements

- Node.js 18.18+ (Node 20 LTS recommended)
- MySQL 8+ or MariaDB 10.5+
- npm

## 1. Create the MySQL database

Open MySQL Workbench, phpMyAdmin, or a MySQL terminal and run:

```sql
CREATE DATABASE aprojumap_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

The application creates its tables automatically at backend startup. You can also run `database/schema.sql` manually.

## 2. Configure the backend

```bash
cd backend
copy .env.example .env
```

On macOS/Linux use `cp .env.example .env`.

Edit `backend/.env` and enter your MySQL credentials and a long random JWT secret:

```env
PORT=5002
CLIENT_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=aprojumap_db
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=8h
ADMIN_NAME=APROJUMAP Administrator
ADMIN_EMAIL=admin@aprojumap.org
ADMIN_PASSWORD=ChangeMe123!

# Optional e-mail (password reset + contact notifications)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM=APROJUMAP <aprojumap5@gmail.com>
CONTACT_RECEIVER=aprojumap5@gmail.com
```

**Important:** Change the default admin password before putting the site online. The first backend startup creates the admin account only if that email does not already exist. If you change `ADMIN_PASSWORD` later, it does not overwrite an existing account's password. Change it through a password-management feature or reset it securely in the database.

Install and start the backend:

```bash
npm install
npm run dev
```

The API runs at `http://localhost:5002` (see `PORT` in `.env`). Health check: `http://localhost:5002/api/health`.

## 3. Configure the frontend

Open a second terminal:

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

On macOS/Linux use `cp .env.example .env`.

The frontend runs at `http://localhost:5173`.

## 4. Sign in as administrator

Open `http://localhost:5173/admin/login` and use the email and password from `backend/.env`.

Only the seeded administrator can manage posts. Do not share the administrator credentials. Public visitors do not need an account.

## 5. Resetting the administrator password

Three ways, all saved in the `admins.password_hash` column (bcrypt):

1. **Forgot password link** – `http://localhost:5173/admin/forgot-password`. The server stores a one-time token (SHA-256 hash, valid 30 minutes) in the `password_resets` table and e-mails a link to `/admin/reset-password?token=...`.
   - If `SMTP_HOST` is empty in `backend/.env`, the link is **printed in the backend terminal** instead of being e-mailed (handy on a local computer).
   - To send real e-mails with Gmail, set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER=<your gmail>` and `SMTP_PASS=<a Google "App password">`.
2. **While signed in** – Dashboard → **Security** → enter the current password and a new one.
3. **Directly in the database (no e-mail needed)**:
   ```bash
   cd backend
   npm run reset-admin-password -- admin@aprojumap.org "NewPassword123"
   ```

Passwords need at least 8 characters, with a letter and a number.

## 6. Production build

Frontend:

```bash
cd frontend
npm run build
```

Serve the generated `frontend/dist` directory through Nginx/Apache or a static hosting service. Run the backend with a process manager such as PM2:

```bash
cd backend
npm start
```

Set `CLIENT_ORIGIN` to your real website origin and set `VITE_API_URL` in the frontend environment to your deployed API base URL, for example `https://api.example.org/api`.

Use HTTPS in production. Keep `.env`, database credentials, and JWT secrets private. Back up both the MySQL database and `backend/uploads`.

## Project structure

```text
aprojumap-website/
├── README.md
├── database/
│   └── schema.sql
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── scripts/reset-admin-password.js
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/auth.js
│   │   ├── middleware/upload.js
│   │   ├── routes/auth.routes.js      (login, forgot/reset/change password)
│   │   ├── routes/contact.routes.js
│   │   ├── routes/posts.routes.js
│   │   ├── utils/asyncHandler.js
│   │   ├── utils/mailer.js
│   │   ├── utils/password.js
│   │   ├── utils/slug.js
│   │   └── server.js
│   └── uploads/.gitkeep
└── frontend/
    ├── .env.example
    ├── package.json
    ├── index.html
    ├── public/logo.jpg
    ├── vite.config.js
    └── src/
        ├── api/client.js
        ├── components/
        ├── pages/        (Home, About, Activities, Activity, Contact, Admin*, ForgotPassword, ResetPassword)
        ├── siteInfo.js   (contact details, districts, sectors)
        ├── App.jsx
        ├── main.jsx
        └── theme.css
```

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API status |
| POST | `/api/auth/login` | Public | Administrator login |
| GET | `/api/auth/me` | Admin | Current admin profile |
| GET | `/api/posts` | Public | Published posts |
| GET | `/api/posts/:id` | Public | Published post detail |
| GET | `/api/posts/admin/all` | Admin | All posts, including drafts |
| POST | `/api/posts` | Admin | Create a post (multipart form, `images`) |
| PUT | `/api/posts/:id` | Admin | Update a post (multipart form, `images`) |
| DELETE | `/api/posts/:id` | Admin | Delete a post and its stored images |
| POST | `/api/auth/forgot-password` | Public | Create a reset token and send the link |
| POST | `/api/auth/reset-password` | Public (token) | Save a new password |
| POST | `/api/auth/change-password` | Admin | Change password while signed in |
| GET | `/api/settings` | Public | Read public contact details |
| PUT | `/api/settings` | Admin | Update public contact details |
| POST | `/api/contact` | Public | Send a contact message |
| GET | `/api/contact/admin/all` | Admin | List contact messages |
| PATCH | `/api/contact/:id/read` | Admin | Mark a message as read |
| DELETE | `/api/contact/:id` | Admin | Delete a message |

## Security notes

- All write endpoints require a valid JWT and the `admin` role.
- Passwords are hashed using bcrypt.
- The backend validates uploaded file type and size.
- Configure HTTPS, strong credentials, database backups, and server-side rate limiting before public production deployment.
- Reset tokens are random, stored only as hashes, expire after 30 minutes and work once; the forgot-password form answers identically for unknown e-mails.
- This starter project intentionally has one administrator account and no public registration route.

