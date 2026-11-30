#!/usr/bin/env bash
# Isolated throwaway Postgres; never touches the project database.
set -euo pipefail
R=$(cd "$(dirname "$0")/../.." && pwd)
D=$(mktemp -d /tmp/bcd-alias-XXXXXX)
PGBIN=${PGBIN:-}
U="setpriv --reuid=1000 --regid=1000 --clear-groups"
chmod 777 "$D"
$U initdb -D "$D/data" -U postgres -A trust >/dev/null
$U pg_ctl -D "$D/data" -o "-p 55471 -k $D -c listen_addresses=''" -l "$D/log" -w start >/dev/null
trap '$U pg_ctl -D "$D/data" stop -m fast >/dev/null' EXIT
cd "$R"
P=(env -u PGHOST -u PGPORT -u PGUSER -u PGPASSWORD -u PGDATABASE psql -h "$D" -p 55471 -U postgres -d postgres -X -q -t -v ON_ERROR_STOP=1)
"${P[@]}" -f supabase/tests/login_aliases_fixture.sql
"${P[@]}" -f supabase/rollout/login_aliases/01_schema.sql
"${P[@]}" -f supabase/rollout/login_aliases/01_schema.sql   # idempotent
"${P[@]}" -f supabase/tests/login_aliases.sql
