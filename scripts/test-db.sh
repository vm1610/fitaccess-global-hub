#!/usr/bin/env bash
# Applies every migration to a throwaway database and runs the SQL tests.
# Usage: scripts/test-db.sh            (uses local Postgres via PG* env vars)
set -euo pipefail
cd "$(dirname "$0")/.."

DB="${TEST_DB:-fitaccess_test}"
dropdb --if-exists "$DB"
createdb "$DB"
trap '[ "${KEEP_DB:-}" = 1 ] || dropdb --if-exists "$DB"' EXIT

PSQL=(psql -X -q -v ON_ERROR_STOP=1 -d "$DB")

"${PSQL[@]}" -f supabase/tests/00_supabase_shim.sql
for f in supabase/migrations/*.sql; do
  "${PSQL[@]}" -f "$f"
done

status=0
for t in supabase/tests/[1-9]*_test.sql; do
  echo "── $(basename "$t")"
  "${PSQL[@]}" -f "$t" || status=1
done
exit $status
