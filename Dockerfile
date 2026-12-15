FROM php:8.4-apache
RUN docker-php-ext-install pdo_mysql \
    && a2enmod headers \
    && sed -ri 's!/var/www/html!/var/www/nexplay/public!g' /etc/apache2/sites-available/000-default.conf \
    && printf 'expose_php=Off\ndisplay_errors=Off\nlog_errors=On\nsession.use_strict_mode=1\n' > /usr/local/etc/php/conf.d/nexplay.ini
WORKDIR /var/www/nexplay
COPY public ./public
COPY config/load.php ./config/load.php
COPY tools ./tools
COPY deploy/nexplay-apache.conf /etc/apache2/conf-available/nexplay.conf
COPY deploy/start.sh /usr/local/bin/nexplay-start
RUN a2enconf nexplay && sed -i 's/\r$//' /usr/local/bin/nexplay-start && chmod 755 /usr/local/bin/nexplay-start
EXPOSE 80
ENTRYPOINT ["/usr/local/bin/nexplay-start"]
CMD ["apache2-foreground"]
