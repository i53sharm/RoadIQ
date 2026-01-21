# Cloudflare Tunnel Setup for RoadIQ

## Configuration Created

✅ Cloudflare config file created at: `~/.cloudflared/config.yml`

## Domain Routing

- **Frontend**: `https://roadiq.ca`, `https://www.roadiq.ca`, `https://app.roadiq.ca` → `http://localhost:5173`
- **Backend API**: `https://api.roadiq.ca` → `http://localhost:8000`

## Next Steps

### 1. Start Cloudflare Tunnel

In your terminal, run:
```bash
cloudflared tunnel run
```

Or to run in the background:
```bash
cloudflared tunnel run &
```

### 2. Verify DNS Records

Make sure these CNAME records exist in your Cloudflare DNS:
- `roadiq.ca` → `a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.cfargotunnel.com`
- `www.roadiq.ca` → `a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.cfargotunnel.com`
- `app.roadiq.ca` → `a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.cfargotunnel.com`
- `api.roadiq.ca` → `a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.cfargotunnel.com`

### 3. Start Your Services

Make sure both services are running:
- **Backend**: `http://localhost:8000` (already running)
- **Frontend**: `http://localhost:5173` (already running)

### 4. Test Your Setup

Once the tunnel is running:
- Visit `https://roadiq.ca` - should show your frontend
- Visit `https://api.roadiq.ca/api/health` - should return `{"status":"ok"}`

### 5. Production Build (Optional)

For production, build the frontend with production env:
```bash
cd frontend
npm run build
# Then serve the dist folder, or update tunnel to point to your production server
```

## Troubleshooting

- **Tunnel won't start**: Check that credentials file exists at `/Users/ishaansharma/.cloudflared/a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.json`
- **502 errors**: Make sure both backend and frontend are running locally
- **CORS errors**: Backend CORS has been updated to allow your domains
- **API calls fail**: Check that `VITE_API_BASE` is set correctly (or defaults to localhost in dev)
