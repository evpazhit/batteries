# Rechargeable batteries
Manage your battery charging, storaging and usage.



```
export DBNAME="accs"
sudo -u postgres createuser www-data
createdb $DBNAME
psql -f _accs.schema.dump.sql $DBNAME
# psql $DBNAME -c 'grant all ON all tables in schema public to "www-data"'
# psql $DBNAME -c 'grant all ON all sequences in schema public to "www-data"'
```


