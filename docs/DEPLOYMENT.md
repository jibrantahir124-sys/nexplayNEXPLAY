# Deployment runbook | Contabo + Namecheap + Netlify migration

## 0. Read this first

Only the designated shared-VPS administrator runs commands requiring sudo/root. Students must not share root passwords or database credentials. The server owner must confirm the actual plan, IP, Linux image and access permissions. This guide assumes a clean Ubuntu 24.04 LTS VPS and MySQL 8; the PHP version on that image is normally 8.3. Check instead of guessing. If server is already configured, inspect existing services and coordinate with all eight students. Do not reinstall, reboot, disable sites, or alter firewall rules without agreement. Examples use `example.com`, `203.0.113.10` (documentation IP, not usable) and `jibran`; substitute your actual domain/IP. Don't paste secrets into public chats, source files or Git.

## 1. Buy and access VPS (shared administrator)

- Order the agreed Contabo plan, select Ubuntu 24.04 LTS if offered, and set strong credentials or SSH keys. Choose the 400 GB storage option as agreed. Confirm expiry and auto-renewal settings with your group.
- In the Contabo customer panel find your VPS public IPv4 and login name. On Windows use PowerShell/Windows Terminal. Generate a key if you do not have one (`ssh-keygen -t ed25519`). Keep the private key local. Obtain the SSH server host key fingerprint from trusted provider console or administrator before accepting it. Use `ssh root@YOUR_IP` (or the assigned initial login name).
- Check actual resources:

```bash
cat /etc/os-release
nproc
free -h
df -h
ip -br address
```

- Create a named administrator account rather than doing ordinary work as root. The account must have its own key, and working sudo before restricting root login. Example as root:

```bash
adduser serveradmin
usermod -aG sudo serveradmin
install -d -m 700 -o serveradmin -g serveradmin /home/serveradmin/.ssh
# Put the admin's PUBLIC SSH key (one line) into the file below using nano:
nano /home/serveradmin/.ssh/authorized_keys
chown serveradmin:serveradmin /home/serveradmin/.ssh/authorized_keys
chmod 600 /home/serveradmin/.ssh/authorized_keys
```

- In a separate terminal verify `ssh serveradmin@YOUR_IP` and `sudo -v`. Keep the first session open. Only after all required key access works, set `PermitRootLogin no` and `PasswordAuthentication no` in effective sshd config (Ubuntu includes `/etc/ssh/sshd_config.d/*.conf`; inspect precedence using `sshd -T`). Validate with `sudo sshd -t`, reload `sudo systemctl reload ssh`, and test a new session. Keep provider console recovery available. If you are unsure, don't change SSH config until the admin can verify it.

## 2. Install shared services (once, admin only)

```bash
sudo apt update
sudo apt upgrade  # review changes; coordinate any restart
sudo apt install apache2 mysql-server php-fpm php-cli php-mysql unzip rsync ufw dnsutils
php -v
php -m | grep -i pdo
systemctl list-units --type=service 'php*-fpm.service'
sudo a2enmod proxy_fcgi setenvif headers ssl rewrite
sudo systemctl enable --now apache2 mysql
sudo systemctl enable --now php8.3-fpm  # substitute actual installed version
sudo ufw allow OpenSSH
sudo ufw allow 'Apache Full'
sudo ufw status
# Enable only after confirming SSH rule and any nonstandard SSH port; check Contabo firewall too:
sudo ufw enable
```

Do not open TCP 3306 publicly. Keep MySQL bound to loopback (inspect `sudo ss -lntp` and `/etc/mysql/mysql.conf.d/mysqld.cnf`). Allow only needed ports in Contabo's network firewall (SSH, HTTP 80, HTTPS 443). Do not use phpMyAdmin on the public internet unless properly secured; SSH and CLI suffice. MySQL root should be accessed only by the administrator via local socket, not given to students.

## 3. Isolate all eight projects (repeat per student)

Use one Linux account, private app directory, private DB user/password, separate DB, separate PHP-FPM socket/pool and Apache virtual host per person. Do not give students sudo. Shared physical CPU/RAM are not guaranteed allocations. With 12 GB assumed, tune pool workers after measurement. `pm.max_children=4` and 128 MB PHP script memory limit are starting values, not a hard total RAM cap. The administrator can adjust after load testing. Private database credentials and sessions must not be readable by other students. The admin owns Apache/FPM configuration and only reloads after config tests. The following uses `jibran` for this project; do not repeat the same account/DB names for others.

```bash
sudo adduser --disabled-password --gecos '' jibran
sudo install -d -m 700 -o jibran -g jibran /home/jibran/.ssh
# Add Jibran's PUBLIC key using nano (not the private key).
sudo nano /home/jibran/.ssh/authorized_keys
sudo chown jibran:jibran /home/jibran/.ssh/authorized_keys
sudo chmod 600 /home/jibran/.ssh/authorized_keys
sudo install -d -m 711 -o jibran -g jibran /var/www/jibran
sudo install -d -m 700 -o jibran -g jibran /var/www/jibran/sessions
```

Verify new SSH login `ssh jibran@YOUR_IP`. In MySQL as admin (`sudo mysql`):

```sql
CREATE DATABASE nexplay CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'nexplay'@'127.0.0.1' IDENTIFIED BY 'REPLACE_WITH_A_RANDOM_STRONG_PASSWORD';
GRANT SELECT,INSERT,UPDATE,DELETE ON nexplay.* TO 'nexplay'@'127.0.0.1';
EXIT;
```

Send DB credentials privately. The admin should import schema using their own privileges once the project has been uploaded. No shared DB password or cross-database grants. Files from other projects must not be in this document root.

## 4. Upload project from Windows (student)

Test locally first. From the folder containing `NEXPLAY.zip` (the downloaded archive contains a top-level `nexplay/` folder):

```powershell
scp NEXPLAY.zip jibran@YOUR_IP:/var/www/jibran/
ssh jibran@YOUR_IP
```

On VPS as student (first upload only; back up before overwriting an existing app):

```bash
cd /var/www/jibran
unzip NEXPLAY.zip
cd nexplay
chmod 711 .
chmod 700 config database tools docs deploy
chmod -R u=rwX,go=rX public
cp config/config.example.php config/config.php
chmod 600 config/config.php
nano config/config.php
```

Set DSN/user/password to production values. Initially set secure_cookies false **only for local/private testing**, then set true once HTTPS works. Do not register or transmit passwords over a public HTTP site. Avoid uploading your local config or database exports to the public directory. Remove the ZIP from the server after extraction or store it privately. The admin imports schema from the uploaded file:

```bash
sudo mysql nexplay < /var/www/jibran/nexplay/database/schema.sql
```

Then as student:

```bash
cd /var/www/jibran/nexplay
php tools/seed.php
```

If using SCP individual files later, do not overwrite config.php or run seed on the wrong DB. Version source via Git and take a SQL backup first. The archive has no live credentials. Filesystem perms allow Apache to traverse the parent directory and read public assets but restrict access to private folders. The project owner can read their own files, and root can read all.

## 5. Configure Apache + PHP-FPM (administrator)

Copy templates to shared service config; never expose them in public. Replace `STUDENT` with `jibran`, `DOMAIN` with your actual domain, and use your installed PHP version (example 8.3). The example uses only root and www; if you use no www, remove ServerAlias and omit it from TLS commands. Review resulting files with `cat` before enabling.

```bash
sudo sed -e 's/STUDENT/jibran/g' /var/www/jibran/nexplay/deploy/php-pool.conf | sudo tee /etc/php/8.3/fpm/pool.d/jibran.conf >/dev/null
sudo sed -e 's/STUDENT/jibran/g' -e 's/DOMAIN/example.com/g' /var/www/jibran/nexplay/deploy/apache-vhost.conf | sudo tee /etc/apache2/sites-available/jibran.conf >/dev/null
sudo php-fpm8.3 -t
sudo systemctl reload php8.3-fpm
sudo a2ensite jibran.conf
sudo apache2ctl configtest
sudo systemctl reload apache2
sudo apache2ctl -S
```

Ensure no global PHP handler overrides the pool; inspect effective Apache config and PHP socket. Each vhost should have its own DocumentRoot and socket. The shared default vhost can remain a neutral page, not another student's site. Confirm `sudo ls -l /run/php/jibran.sock`. Test before DNS change:

```bash
curl -i -H 'Host: example.com' http://127.0.0.1/
curl -i -H 'Host: example.com' 'http://127.0.0.1/api.php?action=bootstrap'
```

Expected: HTML with 200, JSON with csrf and user null. The following should not expose secrets:

```bash
curl -i -H 'Host: example.com' http://127.0.0.1/config/config.php
```

Expect 404 or 403, never credentials. A successful GET is not a complete application test. No real logins until HTTPS is ready. If 503 from Apache, check pool/socket; if PHP JSON 503, check config. For 500, check `sudo tail -n 50 /var/log/apache2/jibran-error.log` and `sudo journalctl -u php8.3-fpm -n 50`.

## 6. Domain migration: Namecheap → Contabo, not Netlify hosting

Your domain stays registered at Namecheap. No domain transfer and no extra domain purchase. DNS is a pointer. **Keep the old Netlify project until the new site works on HTTPS.**

First, collect the old DNS configuration: screenshots/export of all DNS records (A, AAAA, CNAME, ALIAS, MX, TXT, CAA, subdomains and nameservers). Note TTL. Find the DNS provider with `nslookup -type=ns example.com` or `dig NS example.com +short`. On Namecheap: Domain List → Manage → Nameservers. On Netlify: team dashboard → Domains, and project → Domain management → Production domains. The active authoritative nameservers determine which DNS editor actually works.

### Case A — Namecheap BasicDNS already active (simplest)

1. Namecheap → Domain List → Manage → Advanced DNS → Host Records.
2. Replace only the root website record(s) pointing to Netlify with A record, host `@`, value `YOUR_CONTABO_IPV4`, TTL Automatic or low if available. Remove conflicting root URL redirect/ALIAS/old A records. Remove old AAAA for web hosts unless you have configured actual Contabo IPv6.
3. Replace the `www` website CNAME with host `www`, value `example.com` (no http, slash, or port). Remove any conflicting `www` records. Preserve MX/TXT/CAA and other subdomains. If mail points at root IP or uses related records, verify email before migration.
4. Save. Do not change nameservers. Nothing else is needed at Namecheap.

### Case B — Netlify/custom nameservers currently active

You can keep Netlify DNS (not hosting) if the DNS zone stays available and editable; update the site records in that DNS provider, replacing NETLIFY/ALIAS/CNAME/A web targets with A and www CNAME, leaving unrelated records. If automatic NETLIFY records cannot be removed without detaching, or you want to stop using Netlify entirely, migrate DNS to Namecheap BasicDNS instead:

1. Copy all necessary DNS records and TTLs from Netlify. Pay particular attention to mail (MX/SPF/DKIM/DMARC), subdomains, ownership verification and CAA. Check DNSSEC/DS before switching; if enabled, coordinate with the DNS provider to avoid broken validation.
2. Namecheap → Domain List → Manage → Nameservers → Namecheap BasicDNS → save. Host records are NOT automatically transferred. Recreate required records immediately in Advanced DNS when the editor becomes available, using A @ and CNAME www as in Case A. Keep the old Netlify DNS zone and website active while resolver caches expire.
3. Check DNS again. Nameserver changes can take a day or longer in rare cases. A-record changes are often quicker but not guaranteed. Never delete your registrar account or entire DNS zone.

### Verify records from your PC

```powershell
nslookup -type=ns example.com
nslookup example.com 1.1.1.1
nslookup www.example.com 8.8.8.8
nslookup -type=AAAA example.com
```

Expected: correct authoritative provider, new VPS IP for both names, no incorrect old IPv6. Check a mobile network as well. DNS is cached; flush local DNS only to clear your own machine. Public port 80 must be reachable before certificate issuance.

## 7. HTTPS with Let's Encrypt (administrator)

Follow the official Certbot instructions for Ubuntu/Apache; on a new Ubuntu system, the recommended snap route is:

```bash
sudo snap install --classic certbot
sudo /snap/bin/certbot --apache -d example.com -d www.example.com
sudo /snap/bin/certbot renew --dry-run
```

If snapd is not installed, install it first with `sudo apt install snapd`; alternatively use the Ubuntu package route consistently (`sudo apt install certbot python3-certbot-apache`, then `sudo certbot --apache ...`). Do not mix competing installations. Only request names whose DNS already points to the VPS. Use actual email for certificate expiry notices. Enable HTTP→HTTPS redirect when asked. Check `curl -I https://example.com` and `curl -I http://example.com`. Confirm the certificate hostname and expiry. Set `secure_cookies` true in private production config **before registering any account on the public site**. Confirm Apache SSL vhost retains the same FPM handler and security headers. Login may fail if secure cookies are used on HTTP (that is expected).

Now register your public account over HTTPS, SSH in as student and run `php tools/admin.php YOUR_REGISTERED_EMAIL` from the project root. Never seed a public default admin password. Sign in again and run the complete acceptance checklist.

## 8. Remove Netlify connection only after success

In the Netlify project → Domain management → Production domains, use the domain's options to remove/detach the custom domain if no longer needed. UI wording may vary. Leave the Netlify project and deployment as a temporary rollback reference. If using Netlify DNS for any service, do not delete that DNS zone. Check your Namecheap domain is active, all important email/subdomains work, HTTPS is valid, and website API, registration and admin work. Then archive the obsolete Netlify project if desired. No need to close the Netlify account. If migration fails, restore the saved old DNS records and nameservers (allow cache time), and reattach old domain to Netlify if necessary. Avoid changing DNS repeatedly.

## 9. Operations, load and backups

One month's hosting ends unless renewed. Schedule a reminder for your group before expiration. Keep a private off-server source backup and database dump; the VPS alone is not backup. As DB admin, dump this DB only (never another student's data):

```bash
sudo install -d -m 700 /var/backups/nexplay
sudo sh -c 'mysqldump --single-transaction --no-tablespaces nexplay | gzip > /var/backups/nexplay/nexplay-$(date +%F).sql.gz'
```

Transfer backup securely via designated administrator and encrypt/store privately. Test restore in a separate test database using `gunzip -c file.sql.gz | mysql test_database` as authorized DB admin. Don't restore over the live DB without a backup. Configure regular retention; monitor disk, logs and auth_attempts table. Remove abandoned play sessions and stale auth attempts via an administrator-approved maintenance process; do not delete finished scores.

Monitor `free -h`, `df -h`, `top`, `sudo ss -lntp`, `sudo systemctl status apache2 mysql php8.3-fpm`. Run a modest authorized load test using ApacheBench or k6, initially 10 concurrent read-only requests on your own site during quiet hours, then gradually increase with admin approval. Do not stress other students or run load tests without their agreement. Measure p95 latency, error rate, RAM and CPU. Pause if latency/error rate rises. Four PHP workers per student is a tunable starting point, not guaranteed capacity. The browser performs actual Canvas rendering, not VPS.

## Official reference links (verified for this guide)
- Contabo first connection: https://help.contabo.com/en/support/solutions/articles/103000271271-how-do-i-connect-to-my-contabo-server-
- Contabo SSH: https://help.contabo.com/en/support/solutions/articles/103000271398-how-do-i-setup-a-ssh-connection-
- Namecheap BasicDNS: https://www.namecheap.com/support/knowledgebase/article.aspx/782/10/how-do-i-set-my-domain-to-use-namecheap-basicdns/
- Namecheap A record: https://www.namecheap.com/support/knowledgebase/article.aspx/319/2237/how-can-i-set-up-an-a-address-record-for-my-domain/
- Namecheap nameservers: https://www.namecheap.com/support/knowledgebase/article.aspx/767/10/how-to-change-dns-for-a-domain/
- Netlify DNS records: https://docs.netlify.com/manage/domains/configure-domains/dns-records/
- Certbot Apache: https://certbot.eff.org/instructions?os=snap&ws=apache
