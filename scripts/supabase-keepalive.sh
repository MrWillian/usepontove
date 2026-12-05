#!/usr/bin/env bash
set -euo pipefail

# Reads one row from `pecas` so the Supabase project stays active (GAL-34, GAL-35).
if [[ -z "${SUPABASE_URL:-}" ]]; then
  echo "SUPABASE_URL is not set" >&2
  exit 1
fi
if [[ -z "${SUPABASE_PUBLISHABLE_KEY:-}" ]]; then
  echo "SUPABASE_PUBLISHABLE_KEY is not set" >&2
  exit 1
fi

curl --fail --silent --show-error --max-time 20 \
  "$SUPABASE_URL/rest/v1/pecas?select=id&limit=1" \
  -H "apikey: $SUPABASE_PUBLISHABLE_KEY" \
  -H "Authorization: Bearer $SUPABASE_PUBLISHABLE_KEY"
