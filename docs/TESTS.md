# Acceptance checklist

Run on your local environment, then on the public HTTPS deployment with test accounts. Mark only results you actually observe. A failed core test blocks release.

| Test | Expected |
|---|---|
| GET api.php?action=bootstrap | JSON with csrf/user, 200 |
| GET api.php?action=catalog | 24 rows or fewer, total 408 before import |
| Registration valid | New user, 1000 demo credits, no raw password stored |
| Registration duplicate | 409, no extra user |
| Registration bad username/email/password | 400, no user |
| Wrong login | 401, no authentication |
| Logout then GET library/admin | 401 |
| Login ordinary user, GET admin | 403 |
| POST checkout without CSRF header | 403 |
| Search/filter/pagination | Correct matching and distinct pages |
| Add a premium playable game to cart then checkout | Balance decreases, one order, game added to library |
| Repeat checkout | Empty cart or already owned; no extra charge |
| Insufficient balance | Error; wallet and library unchanged |
| Wishlist toggle | Persists after reload |
| Account B login | Does not see account A's cart/library/orders |
| Owned game review | Review persists; unowned cannot review |
| Library note/status | Saved across logout and login |
| Play free game | Canvas starts after session token, controls work |
| Premium unowned play | Rejected by server |
| Catalog-only game | No misleading play link; play_start rejected |
| All 8 engines | Start, interact, finish and save; wait at least 2 seconds before saving |
| Replay finished token | Rejected; XP not duplicated |
| Impossibly high score | Rejected by basic plausibility checks |
| Daily mission twice | Credits once; second claim rejected |
| Compare | Two/three distinct choices render accurate data |
| PC checker | Low/adequate tier changes result; unknown data marked unknown |
| Recommendation | Budget/time/genre filter works across catalog |
| Wrapped | Counts/seconds/badges reflect actual data |
| Community XSS-like input `<script>alert(1)</script>` | Shown as text, never executed |
| Friend request and accept | Visible to two users, persists |
| Admin add/edit/hide | Site reflects changes; audit logged |
| Admin suspend test user | Further authenticated requests denied |
| Admin restore | Test account can sign in again |
| Admin post moderation | Removed from community |
| Mobile layout | Test at ~390px; navigation and game touch controls usable |
| Keyboard | Ctrl+K focuses search; focus visible; tab order sensible |
| Public domain and www | Correct website and valid HTTPS |
| HTTP request | Redirects to HTTPS |
| Public config/database/tools paths | 404/403, never raw code or secrets |
| MySQL port externally | Not reachable |
| Shared server | Admin checks each vhost and DB privilege separation |
| Backup restore | Restores to separate test DB; no live data overwritten |

## Check the actual database

```sql
SELECT id,username,role,balance,xp FROM users;
SELECT COUNT(*) FROM games;
SELECT COUNT(*) FROM games WHERE engine IS NOT NULL;
SELECT user_id,game_id,status FROM library;
SELECT user_id,total,created_at FROM orders;
SELECT user_id,game_id,score,seconds FROM play_sessions WHERE finished_at IS NOT NULL;
```

Do not publish user emails, password hashes, session tokens or real secrets in screenshots. Make a test account with dummy info. Use browser developer tools Network tab to inspect API requests and responses. Compare to expected DB results.
