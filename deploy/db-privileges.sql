-- The official MariaDB image creates this account before running init scripts.
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'nexplay'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON nexplay.* TO 'nexplay'@'%';
