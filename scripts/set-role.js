#!/usr/bin/env node
// Sets which agent role this laptop's Claude plays, by writing CLAUDE.local.md.
// Usage: node scripts/set-role.js <lead|api|deposits|loans>
// CLAUDE.local.md is personal and gitignored, so each person keeps their own.

const fs = require('fs');
const path = require('path');

const ROLES = {
  lead: 'Lead (app shell, shared types, UI kit, builds, merging)',
  api: 'API (data layer, formatting, sorting, calculator)',
  deposits: 'Deposits (deposits screens, compare feature)',
  loans: 'Loans (loans screens, preferences, More screen)',
};

const role = (process.argv[2] || '').toLowerCase();
if (!ROLES[role]) {
  console.error(`Usage: node scripts/set-role.js <${Object.keys(ROLES).join('|')}>`);
  process.exit(1);
}

const root = path.resolve(__dirname, '..');
const brief = path.join(root, 'docs', 'roles', `${role}.md`);
if (!fs.existsSync(brief)) {
  console.error(`Role brief not found: docs/roles/${role}.md (did you pull the latest main?)`);
  process.exit(1);
}

const content = `# Personal agent setup (gitignored, written by scripts/set-role.js)\n@docs/roles/${role}.md\n`;
fs.writeFileSync(path.join(root, 'CLAUDE.local.md'), content);

// Make sure it never gets committed.
const gitignore = path.join(root, '.gitignore');
const ignored = fs.existsSync(gitignore) ? fs.readFileSync(gitignore, 'utf8') : '';
if (!/^CLAUDE\.local\.md$/m.test(ignored)) {
  fs.appendFileSync(gitignore, `${ignored.endsWith('\n') || ignored === '' ? '' : '\n'}CLAUDE.local.md\n`);
}

console.log(`This laptop's Claude is now the ${ROLES[role]} agent.`);
console.log('Check: start `claude` and ask "Which role are you, and what\'s your first task?"');
