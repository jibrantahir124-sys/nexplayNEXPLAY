#!/bin/sh
set -eu
cd /var/www/nexplay
php tools/production_init.php
exec docker-php-entrypoint "$@"
