#!/usr/bin/env bash
set -euo pipefail
R=$(cd "$(dirname "$0")/../.." && pwd)
PG_BIN=$(dirname "$(printf '%s\n' /nix/store/*postgresql-17.12/bin/initdb | head -1)")
export PATH="$PG_BIN:$PATH"
D=$(mktemp -d /tmp/bcd-board-consolidation-XXXXXX)
U="setpriv --reuid=1000 --regid=1000 --clear-groups"
chmod 777 "$D"
$U initdb -D "$D/data" -U postgres -A trust >/dev/null
$U pg_ctl -D "$D/data" -o "-p 55473 -k $D -c listen_addresses=''" -l "$D/log" -w start >/dev/null
trap '$U pg_ctl -D "$D/data" stop -m fast >/dev/null' EXIT
P=(env -u PGHOST -u PGPORT -u PGUSER -u PGPASSWORD -u PGDATABASE psql -h "$D" -p 55473 -U postgres -d postgres -X -q -t -v ON_ERROR_STOP=1)
"${P[@]}" -f "$R/supabase/tests/login_aliases_fixture.sql"
"${P[@]}" -f "$R/supabase/rollout/login_aliases/01_schema.sql"
"${P[@]}" -f "$R/supabase/tests/board_consolidation_fixture.sql"
"${P[@]}" -f "$R/supabase/rollout/login_aliases/30_board_consolidation.sql"
"${P[@]}" -f "$R/supabase/rollout/login_aliases/34_board_rollback.sql"
"${P[@]}" -f "$R/supabase/tests/board_consolidation.sql"
