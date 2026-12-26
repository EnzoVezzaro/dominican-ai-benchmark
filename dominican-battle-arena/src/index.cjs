#!/usr/bin/env node
const { startServer } = require('./server.cjs');
const args = process.argv.slice(2);
const open = !args.includes('--no-open');
startServer({ open }).catch((err) => { console.error(err); process.exit(1); });
