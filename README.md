# Rechargeable batteries
Manage your battery charging, storaging and usage.

sudo -u postgres createuser www-data
psql accs -c 'grant all ON all tables in schema public to "www-data"'
psql accs -c 'grant all ON all sequences in schema public to "www-data"'
