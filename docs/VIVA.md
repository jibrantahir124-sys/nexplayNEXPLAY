# Viva & portfolio notes

## Architecture

Browser HTML/CSS/JS -> HTTP(S) fetch JSON -> Apache per-domain vhost -> PHP-FPM per-user pool -> PHP API -> PDO prepared statements -> MySQL. Same-origin HTTP calls avoid cross-origin complications. Games render in browser Canvas; server stores results. Domain registered at Namecheap, DNS points to VPS; Apache routes by Host. The old Netlify project is no longer the web host after migration.

## ER relationships (simplified)

```mermaid
erDiagram
 USERS ||--o{ LIBRARY : owns
 GAMES ||--o{ LIBRARY : acquired
 USERS ||--o{ CART : adds
 GAMES ||--o{ CART : contains
 USERS ||--o{ WISHLIST : saves
 GAMES ||--o{ WISHLIST : listed
 USERS ||--o{ ORDERS : places
 ORDERS ||--o{ ORDER_ITEMS : contains
 GAMES ||--o{ ORDER_ITEMS : purchased
 USERS ||--o{ PLAY_SESSIONS : plays
 GAMES ||--o{ PLAY_SESSIONS : tracks
 USERS ||--o{ REVIEWS : writes
 GAMES ||--o{ REVIEWS : receives
 USERS ||--o{ USER_ACHIEVEMENTS : earns
 ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : defines
 USERS ||--o{ POSTS : writes
 USERS ||--o{ FRIENDSHIPS : requests
 USERS ||--o{ WALLET_LOG : records
 GAMES ||--o{ PRICE_HISTORY : tracks
```

## 12 questions to defend

1. Why MySQL? Relationships, foreign keys, constraints and transactions fit ownership, order, user and game records.
2. Why PHP? Server-side business logic and database access; JS cannot safely hold database credentials.
3. How login works? Server verifies password_hash via password_verify, regenerates session ID and stores user ID in session. Browser carries an HttpOnly cookie.
4. Why validation twice? Browser validation helps UX; server validation enforces security even if client is modified.
5. SQL injection? PDO prepares SQL and binds inputs; dynamic ordering/table names use fixed allowlists, not arbitrary user text.
6. CSRF? Session random token sent in X-CSRF-Token on POST. Cookie alone is not enough authorization for writes.
7. Checkout? Lock wallet row, select valid unowned games, verify balance, insert order/items/library and wallet entry, commit together or roll back.
8. How admin differs? Role stored in DB and checked by PHP each time; hiding admin menu alone would not protect endpoint.
9. What is CRUD? Create/read/update/delete; here games can be added/edited/hidden (soft delete), orders preserved, community posts physically removed.
10. Playtime and score? A random session token connects the session to user/game, start timestamp on server, finish once. Score originates in client and is plausibility-checked, not secure anti-cheat.
11. Compatibility? Rule compares entered CPU/GPU tiers and RAM against stored simulated requirements. Not actual benchmarks. Unknown data returns unavailable.
12. Recommendations? SQL filters catalog by genre, budget and estimated session time. No AI service or machine-learning model; explain rule-based algorithm.

## API quick map

GET: bootstrap, catalog, detail, library, wishlist, cart, orders, stats, leaderboard, community, friends, price_history, admin, admin_detail. POST: register, login, logout, profile, library_update, wishlist_toggle, cart_toggle, checkout, review, play_start, play_finish, mission, post, friend, admin_game, admin_user, admin_post. JSON errors use HTTP status codes. All POSTs require CSRF, and private operations require an authenticated user. API source is the definitive reference.

## Suggested demo story

Register -> explore catalog -> claim/buy an original game -> library -> play -> score -> wrapped and mission -> PC checker -> compare -> friend request / community -> admin adds or edits a game -> see catalog update. Clearly call the store credits fictional. Describe exactly what you tested. State that official game downloads, money, real benchmarks and production anti-cheat are outside scope. Credit AI assistance as required by academic policy.
