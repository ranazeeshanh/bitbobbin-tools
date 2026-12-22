#!/bin/sh
cd "$(dirname "$0")" || exit 1
if command -v node >/dev/null 2>&1; then
  exec node start.mjs
fi
printf '%s\n' 'Node.js 18 or newer is required for the local launcher. You can also use the hosted Bitbobbin Document Sorter without installing Node.js.'
read -r reply
