const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE test (id INTEGER, name TEXT)');
const stmt = db.prepare('INSERT INTO test (id, name) VALUES (?, ?)');
stmt.run(1, 'hello');
const getStmt = db.prepare('SELECT * FROM test WHERE id = ?');
console.log(getStmt.get(1));
const allStmt = db.prepare('SELECT * FROM test');
console.log(allStmt.all());
