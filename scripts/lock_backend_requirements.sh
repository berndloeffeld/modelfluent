#!/usr/bin/env bash
# Regenerates the hash-pinned backend locks (backend/requirements*.txt) from their declared
# dependencies (backend/requirements*.in). Run it after editing an .in file, then commit both.
# Order matters: the runtime lock constrains the dev lock, so both agree on every shared package.
#
# CUSTOM_COMPILE_COMMAND: Dependabot reads its pip-compile options from the header of the lock,
# so the header is set explicitly.
set -euo pipefail
cd "$(dirname "$0")/../backend"

PIP_COMPILE="${PIP_COMPILE:-.venv/bin/pip-compile}"
OPTIONS=(--generate-hashes --allow-unsafe --strip-extras)

for name in requirements requirements-dev; do
  echo "locking $name.txt"
  CUSTOM_COMPILE_COMMAND="pip-compile ${OPTIONS[*]} $name.in" \
    "$PIP_COMPILE" --quiet "${OPTIONS[@]}" "$name.in"
done
