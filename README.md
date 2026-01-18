# Bubbsters Proxy Server

A simple HTTP/HTTPS proxy server that can be deployed to Railway.app or any cloud platform for secure tunneling from your laptop.

## Features

- HTTP and HTTPS proxy support (CONNECT method)
- **Easy Railway.app deployment** - one-click deploy
- Optional authentication using bearer tokens
- Configurable port
- Works with both HTTP and HTTPS traffic
- Docker support for any cloud platform

## Deploy to Railway.app (Recommended - Free Tier Available)

Railway.app is the easiest way to deploy this proxy server.

### 1. Prerequisites

- Create a free account at [railway.app](https://railway.app)
- Install Railway CLI (optional):
  ```bash
  npm install -g @railway/cli
  ```

### 2. Deploy via GitHub (Easiest)

1. Push this code to a GitHub repository
2. Go to [railway.app](https://railway.app)
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Railway will automatically detect and deploy

### 3. Deploy via Railway CLI

```bash
# Login to Railway
railway login

# Initialize project
railway init

# Deploy
railway up
```

### 4. Configure Railway

After deployment:
1. Go to your Railway project dashboard
2. Click on your service → "Settings" → "Networking"
3. Click "Generate Domain" to get a public URL (e.g., `your-app.up.railway.app`)
4. Note the URL - this is your proxy server address

### 5. Configure Your Laptop Proxy

Use your Railway domain:
- **HTTP Proxy**: `your-app.up.railway.app`
- **Port**: `443` (Railway uses HTTPS)
- **HTTPS Proxy**: Same settings

Railway automatically provides HTTPS, so all traffic is encrypted!

### 6. Add Authentication (Optional but Recommended)

In Railway dashboard:
1. Go to "Variables" tab
2. Add variable: `AUTH_TOKEN` = `your-secret-token`
3. Redeploy

Then update [config.json](config.json) or set via Railway variables.

---

## Alternative: Cloudflare Tunnel (Not Recommended for Proxies)

This is the easiest and most secure method.

### 1. Install cloudflared

**Windows:**
```powershell
# Download from https://github.com/cloudflare/cloudflared/releases
# Or use winget:
winget install --id Cloudflare.cloudflared
```

**macOS:**
```bash
brew install cloudflared
```

**Linux:**
```bash
wget https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64.deb
sudo dpkg -i cloudflared-linux-amd64.deb
```

### 2. Install Proxy Dependencies

```bash
npm install
```

### 3. Start the Proxy Server

In one terminal:
```bash
npm start
```

### 4. Create Cloudflare Tunnel

In another terminal:

```bash
# Login to Cloudflare
cloudflared tunnel login

# Create a tunnel
cloudflared tunnel create bubbsters-proxy

# Note the Tunnel ID from the output
```

### 5. Run the Tunnel

```bash
cloudflared tunnel --url http://localhost:8080 run bubbsters-proxy
```

Or use the quick tunnel (no account needed):
```bash
cloudflared tunnel --url http://localhost:8080
```

This will give you a URL like `https://random-name.trycloudflare.com` that tunnels to your proxy.

### 6. Configure Your Laptop

Use the cloudflared URL as your proxy:
- **HTTP Proxy**: `random-name.trycloudflare.com`
- **Port**: `443`
- **Protocol**: HTTPS

Your traffic is now encrypted end-to-end through Cloudflare!

## Manual Setup (Without Cloudflare)

If you want to deploy directly to a server without Cloudflare:

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure

Edit `config.json`:

```json
{
  "port": 8080,
  "authToken": "your-secret-token-here"
}
```

- **port**: The port the proxy server will listen on (default: 8080)
- **authToken**: Optional authentication token. Leave empty (`""`) to disable auth.

### 3. Run the Server

```bash
npm start
```

The server will start and display:
```
Proxy server running on port 8080
Auth token: enabled/disabled
Configure your laptop to use: http://YOUR_SERVER_IP:8080
```

## Deploying to a Web Server

1. Upload all files to your web server
2. SSH into your server
3. Run `npm install`
4. Start the proxy: `npm start`
5. Consider using PM2 or similar to keep it running:
   ```bash
   npm install -g pm2
   pm2 start main.js --name proxy
   pm2 save
   pm2 startup
   ```

## Configure Your Laptop

### Windows

1. Open Settings > Network & Internet > Proxy
2. Enable "Use a proxy server"
3. Address: `http://YOUR_SERVER_IP`
4. Port: `8080` (or your configured port)

### macOS

1. System Preferences > Network
2. Select your network > Advanced > Proxies
3. Check "Web Proxy (HTTP)" and "Secure Web Proxy (HTTPS)"
4. Server: `YOUR_SERVER_IP`
5. Port: `8080`

### Linux

```bash
export http_proxy=http://YOUR_SERVER_IP:8080
export https_proxy=http://YOUR_SERVER_IP:8080
```

### Browser (Firefox)

1. Settings > Network Settings
2. Manual proxy configuration
3. HTTP Proxy: `YOUR_SERVER_IP`, Port: `8080`
4. Check "Also use this proxy for HTTPS"

## Authentication

If you set an `authToken` in config.json, add it to your proxy settings:

**Format**: `http://YOUR_SERVER_IP:8080`
**Header**: Add `Proxy-Authorization: Bearer your-secret-token-here`

For command-line tools:
```bash
export http_proxy=http://YOUR_SERVER_IP:8080
export https_proxy=http://YOUR_SERVER_IP:8080
```

Note: Most system proxy settings don't support custom headers easily. For authenticated proxies, you may need to use application-specific configurations or tools like `proxychains`.

## Security Notes

- This proxy does NOT encrypt traffic between your laptop and the proxy server by default
- Consider using a VPN or SSH tunnel for additional encryption
- Keep your `authToken` secure if using authentication
- Use a firewall to restrict access to the proxy port
- For production use, consider adding HTTPS support with SSL certificates

## Troubleshooting

- **Connection refused**: Check firewall rules on your server
- **502 Bad Gateway**: Target server may be unreachable
- **407 Proxy Auth Required**: Check your authToken configuration
- **Slow performance**: Server bandwidth or network latency issues

## Advanced: SSH Tunnel Alternative

For encrypted traffic, you can also use SSH as a SOCKS proxy:

```bash
ssh -D 8080 -N user@YOUR_SERVER_IP
```

Then configure your system to use SOCKS proxy `localhost:8080`
