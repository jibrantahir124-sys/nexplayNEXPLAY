FROM mariadb:10.11
COPY database/schema.sql /docker-entrypoint-initdb.d/01-schema.sql
COPY database/upgrade_5.sql /docker-entrypoint-initdb.d/02-upgrade-5.sql
COPY database/upgrade_6.sql /docker-entrypoint-initdb.d/03-upgrade-6.sql
COPY deploy/db-privileges.sql /docker-entrypoint-initdb.d/04-privileges.sql
