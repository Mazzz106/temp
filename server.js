const http = require('node:http');

const port = Number(process.env.PORT || 3000);

const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101827">
  <title>Uptime</title>
  <style>
    :root{color-scheme:dark;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#101827;color:#eef2ff}
    *{box-sizing:border-box}
    body{min-height:100vh;margin:0;display:grid;place-items:center;padding:24px}
    main{text-align:center}
    h1{margin:0 0 24px;color:#a5b4fc;font-size:clamp(1.2rem,4vw,1.8rem);font-weight:500;letter-spacing:.08em;text-transform:uppercase}
    #uptime{font-variant-numeric:tabular-nums;font-size:clamp(2rem,9vw,5.5rem);font-weight:700;letter-spacing:.02em}
    #status{min-height:1.5em;margin-top:18px;color:#94a3b8;font-size:.95rem}
  </style>
</head>
<body>
  <main>
    <h1>App uptime</h1>
    <time id="uptime" aria-label="App uptime">Loading…</time>
    <p id="status" role="status">Since this server process started</p>
  </main>
  <script>
    const uptime = document.querySelector('#uptime');
    const status = document.querySelector('#status');
    function format(seconds) {
      const total = Math.floor(seconds);
      const days = Math.floor(total / 86400);
      const hours = Math.floor(total % 86400 / 3600);
      const minutes = Math.floor(total % 3600 / 60);
      const secs = total % 60;
      return days + 'd ' + hours + 'h ' + minutes + 'm ' + secs + 's';
    }
    async function refresh() {
      try {
        const response = await fetch('/api/uptime', {cache: 'no-store'});
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        if (!Number.isFinite(data.uptimeSeconds)) throw new Error('Invalid uptime response');
        uptime.textContent = format(data.uptimeSeconds);
        status.textContent = 'Since this server process started';
      } catch (error) {
        console.error('Unable to fetch app uptime:', error);
        status.textContent = 'Uptime unavailable. Retrying…';
      }
    }
    refresh();
    setInterval(refresh, 1000);
  </script>
</body>
</html>`;

const server = http.createServer((request, response) => {
  if (request.url === '/api/uptime') {
    response.writeHead(200, {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8'
    });
    response.end(JSON.stringify({uptimeSeconds: process.uptime()}));
    return;
  }

  if (request.url === '/' || request.url === '/index.html') {
    response.writeHead(200, {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/html; charset=utf-8'
    });
    response.end(page);
    return;
  }

  response.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
  response.end('Not found');
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Uptime app listening on http://localhost:${port}`);
});
