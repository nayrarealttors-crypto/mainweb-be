const fs   = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '../data/enquiries.json');

function readAll() {
  try {
    const raw = fs.readFileSync(FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeAll(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf8');
}

function insert(record) {
  const all   = readAll();
  const entry = { id: Date.now(), ...record, created_at: new Date().toISOString() };
  all.unshift(entry);
  writeAll(all);
  return entry;
}

function remove(id) {
  const all      = readAll();
  const filtered = all.filter(e => String(e.id) !== String(id));
  writeAll(filtered);
}

module.exports = { readAll, insert, remove };
