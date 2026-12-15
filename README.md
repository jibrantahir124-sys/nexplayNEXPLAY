# NEXPLAY | Play beyond

A full-stack browser gaming website for a Web Technologies semester project. PHP 8.1+ / MySQL 8 / HTML / CSS / vanilla JS. No Node runtime, frameworks, paid APIs, or external images required. **This is a starter implementation, not a deployed or production-certified service.** Commercial games are not distributed and payments are fictional.

## Start here (Windows local setup)

1. Extract this ZIP to `C:\Projects\nexplay`. Open that folder in VS Code. The `public` directory is the web root; never expose the project root.
2. Install PHP 8.1+ and MySQL 8 (or use XAMPP as a convenient PHP + MariaDB alternative; MariaDB is not the exact MySQL engine, so validate on your final MySQL deployment). On XAMPP, start **MySQL** only. Use PHP from `C:\xampp\php\php.exe`. Check `php -v` and `php -m` (must show `PDO` and `pdo_mysql`). Do not use VS Code Live Server for the PHP API.
3. Open PowerShell. To create the local database, use MySQL CLI or phpMyAdmin (if using phpMyAdmin, start Apache as well). Example with an installed MySQL CLI, run `mysql -u root -p`. XAMPP's client is `C:\xampp\mysql\bin\mysql.exe` (default local root may have no password; never leave a remote root account unsecured). Run:

```sql
CREATE DATABASE nexplay CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'nexplay'@'127.0.0.1' IDENTIFIED BY 'REPLACE_WITH_A_UNIQUE_LOCAL_PASSWORD';
GRANT SELECT,INSERT,UPDATE,DELETE ON nexplay.* TO 'nexplay'@'127.0.0.1';
USE nexplay;
SOURCE C:/Projects/nexplay/database/schema.sql;
```

If you use phpMyAdmin, create `nexplay` then import `database/schema.sql` as a database admin, and create a limited user with the SQL above. The schema is not destructive; do not import over another student's database. If the app gets access denied, confirm the host matches the MySQL account and DSN. Do not grant root to the app.

4. Copy `config/config.example.php` to `config/config.php`. Replace `REPLACE_ME` with your local DB password. Keep `secure_cookies` false for localhost HTTP only. The config is outside the document root and ignored by Git.
5. Run these commands from the project folder (use the full XAMPP PHP path if PHP is not in PATH):

```powershell
Copy-Item config/config.example.php config/config.php # only if not already copied
# edit config/config.php before seeding
php tools/seed.php
php -S 127.0.0.1:8000 -t public
```

6. Open http://127.0.0.1:8000 in your browser. Register your account. Open a second terminal in the same folder, and promote only your own account:

```powershell
php tools/admin.php you@example.com
```

Refresh the browser or sign out/in. The admin link appears. Do not add a public route that promotes users. The seed creates eight genuinely playable original mini-games and 400 clearly labeled fictional catalog entries, using twelve original abstract SVG images. No other assets are needed. Seed can be repeated without duplicate rows (it does not overwrite edited games). Use `tools/import_catalog.php` for additional catalog metadata you are allowed to use, following `database/catalog-example.csv`. The CSV sample is only an example and is not automatically imported. Real title data, official artwork, trailers and verified hardware benchmarks are not bundled. Credits never represent money.

7. Run the smoke-test checklist in `docs/TESTS.md`. Do not deploy until all must-pass local checks pass.

## Files

- `public/index.html` — shared shell, navigation and accessible page container
- `public/assets/style.css` — responsive design tokens, UI components and layout
- `public/assets/app.js` — hash routing, UI rendering, fetch API, form validation, discovery and comparison
- `public/assets/games.js` — eight Canvas games with keyboard/pointer/touch controls
- `public/assets/art-*.svg` — original local artwork; `default.svg` fallback
- `public/api.php` — PHP JSON API, database queries, auth, permissions and transactions
- `database/schema.sql` — relational tables including users, games, library, orders and scores
- `config/config.example.php` — example credentials only
- `tools/seed.php`, `tools/admin.php`, `tools/import_catalog.php` — CLI setup utilities
- `deploy/` — Apache virtual host and per-student PHP-FPM pool templates
- `docs/DEPLOYMENT.md` — exact shared VPS, DNS, Netlify and HTTPS sequence
- `docs/PHASES.md` — build plan and remaining feature backlog
- `docs/TESTS.md` — local and public acceptance tests
- `docs/VIVA.md` — architecture, ER relationships, API and viva questions

## What is included vs. not yet included

Implemented in source: store search/filter/sort/pagination; fictional catalog, prices and price history; user registration/login/logout; profile bio/hardware fields; cart/wishlist, simulated checkout, library, backlog, favourites and notes; original mini-games; game session score/playtime; game reviews; daily reward, XP and badges; rule-based recommendations; tier-based compatibility estimates; compare current search results; all-time Gaming Wrapped; leaderboard and rolling weekly challenge; community posts; friend requests and teammate directory; admin create/edit/hide games, suspend/restore users, orders, summary counts, moderate posts and audit. No real monetary transactions, real commercial gameplay, actual anti-cheat, password recovery, private messaging, formal tournament bracket, verified PC hardware database, or automatic real catalog API import. More enhancements are listed in PHASES. Server and DNS have not been changed.

## Troubleshooting

- Setup required / 503: config file missing. Copy and edit the example.
- Server error / 500: look in PHP logs; check pdo_mysql, DB credentials and imported schema. Do not enable public error output.
- Empty catalog: run the seed script in the correct folder and verify the database in config.
- API opens as text: you are using a static server rather than PHP. Stop and use PHP's built-in server or Apache/FPM.
- Cannot save login on localhost: secure_cookies must be false locally, true under HTTPS on production.
- Wrong website appears: virtual host hostnames or DNS are incorrect. See deployment.

## License / portfolio

Original generated art and source are provided for your project. If importing third-party content, verify the license, attribution and permission first. Document AI-assisted development honestly according to university policy. Back up code and SQL independently of the one-month VPS.
