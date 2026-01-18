const http = require('http');
const httpProxy = require('http-proxy');
const url = require('url');
const config = require('./config.json');

const proxy = httpProxy.createProxyServer({});

const server = http.createServer((req, res) => {
  const authHeader = req.headers['proxy-authorization'];

  if (config.authToken && authHeader !== `Bearer ${config.authToken}`) {
    res.writeHead(407, { 'Content-Type': 'text/plain' });
    res.end('Proxy Authentication Required');
    return;
  }

  if (req.method === 'CONNECT') {
    handleConnect(req, res);
  } else {
    handleHttp(req, res);
  }
});

function handleConnect(req, res) {
  const { port, hostname } = url.parse(`http://${req.url}`);
  const net = require('net');

  const serverSocket = net.connect(port || 443, hostname, () => {
    res.write('HTTP/1.1 200 Connection Established\r\n\r\n');
    serverSocket.pipe(res.socket);
    res.socket.pipe(serverSocket);
  });

  serverSocket.on('error', (err) => {
    console.error('CONNECT error:', err.message);
    res.socket.end();
  });

  res.socket.on('error', (err) => {
    console.error('Client socket error:', err.message);
    serverSocket.end();
  });
}

function handleHttp(req, res) {
  const targetUrl = req.url.startsWith('http') ? req.url : `http://${req.headers.host}${req.url}`;

  console.log(`Proxying: ${req.method} ${targetUrl}`);

  try {
    proxy.web(req, res, {
      target: targetUrl,
      changeOrigin: true,
      secure: false
    });
  } catch (err) {
    console.error('Proxy error:', err.message);
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end('Bad Gateway');
  }
}

proxy.on('error', (err, req, res) => {
  console.error('Proxy error:', err.message);
  if (res.writeHead) {
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end('Bad Gateway');
  }
});

const PORT = config.port || 8080;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Proxy server running on port ${PORT}`);
  console.log(`Auth token: ${config.authToken ? 'enabled' : 'disabled'}`);
  console.log(`Configure your laptop to use: http://YOUR_SERVER_IP:${PORT}`);
});

server.on('error', (err) => {
  console.error('Server error:', err.message);
});
