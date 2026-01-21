# Cloudflare DNS Setup - Step by Step

## The Problem
`DNS_PROBE_FINISHED_NXDOMAIN` means Cloudflare doesn't have DNS records for your domain yet.

## Solution: Set Up DNS Records in Cloudflare Dashboard

### Step 1: Log into Cloudflare Dashboard
1. Go to https://dash.cloudflare.com
2. Select your domain: **roadiq.ca**

### Step 2: Go to DNS Settings
1. Click **"DNS"** in the left sidebar
2. Click **"Records"** tab

### Step 3: Add CNAME Records
You need to add **4 CNAME records**. For each one:

1. Click **"Add record"**
2. Select **"CNAME"** as the type
3. Fill in:
   - **Name**: (see below for each)
   - **Target**: `a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.cfargotunnel.com`
   - **Proxy status**: ✅ **Proxied** (orange cloud icon)
   - **TTL**: Auto
4. Click **"Save"**

### Records to Add:

#### Record 1: Root Domain
- **Name**: `@` (or leave blank/root)
- **Target**: `a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.cfargotunnel.com`
- **Proxy**: ✅ Proxied

#### Record 2: WWW Subdomain
- **Name**: `www`
- **Target**: `a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.cfargotunnel.com`
- **Proxy**: ✅ Proxied

#### Record 3: App Subdomain
- **Name**: `app`
- **Target**: `a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.cfargotunnel.com`
- **Proxy**: ✅ Proxied

#### Record 4: API Subdomain
- **Name**: `api`
- **Target**: `a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.cfargotunnel.com`
- **Proxy**: ✅ Proxied

### Step 4: Start the Tunnel

After DNS records are added, start the tunnel in your terminal:

```bash
cloudflared tunnel run
```

You should see output like:
```
2024-01-19T... INF Starting metrics server
2024-01-19T... INF +--------------------------------------------------------------------------------------------+
2024-01-19T... INF |  Your quick Tunnel has been created! Visit it at (it may take some time to be reachable):  |
2024-01-19T... INF +--------------------------------------------------------------------------------------------+
```

### Step 5: Wait for DNS Propagation
- DNS changes can take **1-5 minutes** to propagate
- Keep the tunnel running

### Step 6: Test
Once DNS propagates, test:
- `https://roadiq.ca` → Should show your frontend
- `https://api.roadiq.ca/api/health` → Should return `{"status":"ok"}`

## Troubleshooting

### If DNS still doesn't work:
1. **Check tunnel is running**: `ps aux | grep cloudflared`
2. **Verify DNS records**: In Cloudflare dashboard, make sure all 4 records exist and are **Proxied** (orange cloud)
3. **Check tunnel status**: The tunnel terminal should show "Connected" messages

### If you get 502 errors:
- Make sure backend is running: `curl http://localhost:8000/api/health`
- Make sure frontend is running: `curl http://localhost:5173`

### If tunnel won't start:
- Check credentials file exists: `ls -la ~/.cloudflared/a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb.json`
- If missing, you may need to create the tunnel first: `cloudflared tunnel create a4e86b5c-21eb-4f31-8974-d35cfcc5c8fb`
