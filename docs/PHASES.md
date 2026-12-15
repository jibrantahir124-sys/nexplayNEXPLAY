# Build and delivery phases

The one-day deadline means the objective is a working, defensible demonstration; do not add untested features just to increase file size. The included source is a substantial starting point, not a claim that the entire original wish list is complete. Time blocks below are suggestions, not estimates of guaranteed completion.

| Phase | Work and how to complete it | Acceptance criteria |
|---|---|---|
| 0 | Prepare VS Code, PHP, PDO MySQL, MySQL, Git, browser. Follow README. Confirm Contabo credentials and domain ownership. | PHP CLI and database connect. |
| 1 | Extract archive; open root; copy private config, import schema, seed data. | Server returns bootstrap JSON and 408 listings. |
| 2 | Review `index.html`, `style.css` and SVG art. Customize name/colors if desired. Test desktop and phone widths. | Consistent layout, legible text, keyboard focus, no horizontal page scrolling. |
| 3 | Review schema, keys and constraints. Run seed only after creating DB. Inspect tables using SQL. | Rows and relationships verified. |
| 4 | Register two test users, try duplicate and invalid details, log in/out. Save profile. Promote one account using CLI. | Hashes in DB, user separation, admin role guarded. |
| 5 | Test search, genre filter, sort, pagination, detail, review, price history. Import permitted data if available. | Catalog results match queries; no false claims about commercial gameplay. |
| 6 | Add to cart, wishlist, checkout, check wallet and library. Manage notes/status. Try insufficient balance and duplicate acquisition. | Atomic purchase and ownership, one order per successful checkout. |
| 7 | Play all eight games. Test keyboard and mobile controls, start/finish, score, ownership restrictions. | Actual games run in browser; PHP records finished sessions. |
| 8 | Check hardware tier estimates, recommendations, comparison, Wrapped and price tracker. | Real inputs and stored data drive output; estimates clearly labelled. |
| 9 | Register second account, submit post, send/accept friend request, play a game, claim daily reward, view leaderboard. | Database-backed community, XP and achievements; reward cannot be repeated. |
| 10 | Admin adds, edits, hides game, suspends/restores a test account, moderates post and sees audit logs. | Ordinary users get 403, admin changes propagate. |
| 11 | Follow TESTS.md. Fix blockers before adding optional features. Save Git checkpoint. | Core local test cases pass; no secrets in Git. |
| 12 | Shared administrator installs Apache/PHP-FPM/MySQL, provisions eight isolated sites and firewalls. | SSH key access and per-student DB/site isolation. |
| 13 | Upload code, create private config, import schema, seed, create vhost/pool. Test Host header. | HTML and API available on correct virtual host. |
| 14 | Back up DNS, determine nameservers, point web records to VPS. | Root and www resolve correctly, email records preserved. |
| 15 | Issue TLS, set secure cookies, register admin, run acceptance tests on public site. Detach old Netlify domain only after success. | Valid HTTPS, full user journey and no public private files. |
| 16 | Save Git/source backup and SQL dump. Prepare screenshots, ER diagram, README, viva, fundraising submission. | Portfolio copy preserved, demo accounts and limitations documented. |

## Remaining advanced features — after core testing

- Actual real-game metadata and cover art: import licensed data through the CSV utility; use local permitted cover images with validated paths. Maintain source attribution. For automatic IGDB import, obtain an authorized Twitch/IGDB app, use a server-side client secret and obey terms; do not expose it in JavaScript. No official art is included here.
- Can My PC Run It: create `hardware_components(id,type,model,tier,source,updated_at)` and `game_requirements(game_id,min_cpu_id,min_gpu_id,...)`; use curated, sourced comparisons, not model name substring matching. Add recommended hardware and store filter. Current tier checker is functional but not a real benchmark.
- Game comparison: persist selected IDs across searches; add dedicated compare lookup; include verified ratings, metadata and screenshots.
- Gaming Wrapped: add date-range queries and export/share; current view is all-time. Add profile showcase, avatar/banner, themes and public/private profiles.
- Formal tournaments: add `tournaments`, `tournament_entries`, start/end dates, eligibility, per-game rankings and prizes. Current seven-day leaderboard is a simplified competition, not a bracket or tournament registration system.
- Weekly missions: add mission definitions and period keys; reward in a transaction; enforce unique claim. Current mission is daily, with four achievements.
- Gift a game: accepted friend only; lock wallet, validate eligible game and recipient ownership, create gift order + ownership in transaction; avoid double charging.
- Messaging and notifications: add conversation membership, messages and notifications tables; authorize every read/write; use 15–30s polling only while relevant view is visible; rate limit spam and add report/block tools.
- Price alerts: `price_alerts(user_id,game_id,target_price)` and notification creation when admin updates price. Current history is simulated, not external live prices.
- Custom collections, onboarding, release calendar, budget planner and gaming news: add one at a time; use permitted sources and avoid invented actual announcements.
- Security expansion: email verification/reset via trusted SMTP, CSRF rotation, rate limits on writes, moderation, privacy/delete-account workflow, automated integration tests, score plausibility improvements. No fully cheat-proof browser game scores.

A practical day: foundation and local core first; server prep in parallel with your group's administrator; deploy and verify before spending remaining time on stretch features. Do not wait until the end of the day to test DNS/HTTPS.
