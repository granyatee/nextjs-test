const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

// Start server on an ephemeral port by setting PORT=0
const env = Object.assign({}, process.env, { PORT: 0 });
const serverProcess = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });

let started = false;
serverProcess.stdout.on('data', (chunk) => {
  const line = chunk.toString();
  process.stdout.write(line);
  const m = line.match(/Server listening on port (\d+)/);
  if (m && !started) {
    started = true;
    const port = Number(m[1]);
    // make a request
    http.get({ hostname: '127.0.0.1', port, path: '/' }, (res) => {
      let body = '';
      res.on('data', (c) => body += c.toString());
      res.on('end', () => {
        console.log('Smoke request status:', res.statusCode);
        serverProcess.kill();
        if (res.statusCode === 200) process.exit(0);
        else process.exit(2);
      });
    }).on('error', (err) => {
      console.error('Request error', err.message);
      serverProcess.kill();
      process.exit(2);
    });
  }
});

serverProcess.stderr.on('data', (d) => process.stderr.write(d.toString()));
serverProcess.on('exit', (code) => {
  if (!started) {
    console.error('Server process exited before reporting port, code=', code);
    process.exit(2);
  }
});

// safety timeout
setTimeout(() => {
  console.error('Smoke server test timed out');
  serverProcess.kill();
  process.exit(2);
}, 10000);
