const express = require('express');
const path = require('path');

const app = express();

// Serve static Next-like page if present
app.get('/', (req, res) => {
  res.send('<!doctype html><html><head><meta charset="utf-8"><title>frontpage</title></head><body><h1>Welcome to frontpage (Express)</h1></body></html>');
});

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from Express API' });
});

const port = process.env.PORT || 3000;
const server = app.listen(port, () => {
  const actualPort = server.address().port;
  console.log(`Server listening on port ${actualPort}`);
});

module.exports = server;
