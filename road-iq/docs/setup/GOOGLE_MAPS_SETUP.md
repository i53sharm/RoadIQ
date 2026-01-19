# Google Maps API Setup & Usage Tracking

## ✅ API Key Configuration

Your Google Maps API key has been configured in `.env`:

- **Backend**: `GOOGLE_MAPS_API_KEY` (for Street View Static API)
- **Frontend**: `VITE_GOOGLE_MAPS_API_KEY` (for Maps JavaScript API)

**⚠️ Security Note**: The `.env` file is excluded from git (via `.gitignore`) to keep your API key private. Never commit `.env` to version control.

## 📊 Usage Limits & Tracking

### Current Configuration

- **Monthly Limit**: 25,000 dynamic map loads (hard stop)
- **Warning Threshold**: 20,000 calls (80% of limit)
- **Current Usage**: Tracked in `backend/google_maps_usage.json`

### Usage Tracking

The system automatically tracks API usage:

1. **Automatic Tracking**: Every Street View API call is recorded
2. **Monthly Reset**: Usage resets automatically at the start of each month
3. **Warnings**: System warns when approaching 80% of limit (20,000 calls)
4. **Hard Limit**: System stops making API calls at 25,000 calls/month

### Check Current Usage

View current usage via the backend health endpoint or check the usage file:

```bash
# View usage file
cat backend/google_maps_usage.json

# Or check via API (if endpoint is added)
curl http://localhost:8000/api/health
```

### Usage File Location

```
backend/google_maps_usage.json
```

Format:
```json
{
  "monthly_calls": 0,
  "last_reset": "2026-01-18T...",
  "current_month": "2026-01",
  "call_history": [...]
}
```

## 🔒 Setting Up Quotas in Google Cloud Console

To add additional protection and prevent unexpected charges:

### Step 1: Go to Google Cloud Console

1. Visit: https://console.cloud.google.com/
2. Select your project
3. Navigate to **APIs & Services** → **Quotas**

### Step 2: Find Maps API Quotas

1. Search for "Maps JavaScript API" or "Street View Static API"
2. Filter by your API key or project

### Step 3: Set Daily/Monthly Quotas

For **Maps JavaScript API** (Dynamic Maps):
- Find "Requests per day" or "Requests per month"
- Click **Edit Quotas**
- Set to **25,000** (or lower for extra safety)
- Click **Save**

For **Street View Static API**:
- Find "Requests per day" or "Requests per month"
- Set to **25,000** (or lower)

### Step 4: Set Up Alerts

1. Go to **Monitoring** → **Alerting**
2. Create an alert for API usage approaching limits
3. Set threshold at 20,000 calls (80% of your limit)
4. Configure email notifications

## 📈 API Call Types

The system tracks these Google Maps API calls:

1. **Street View Static API** - Used when analyzing Street View images
   - Endpoint: `/api/analyze-streetview`
   - Cost: ~$0.007 per image

2. **Maps JavaScript API (Dynamic Maps)** - Used in frontend map views
   - Frontend pages: `/map`, `/streetview`
   - Cost: Free up to 28,000 loads/month (your limit)

## ⚠️ Important Notes

1. **Hard Limit Protection**: The backend will **stop making Street View API calls** once 25,000 calls are reached in a month. This prevents exceeding your quota.

2. **Frontend Limits**: Frontend map views (Maps JavaScript API) are not tracked server-side, but Google Cloud Console quotas will still apply.

3. **Monthly Reset**: Usage automatically resets on the first day of each month.

4. **Monitoring**: Check `backend/google_maps_usage.json` regularly to monitor usage.

5. **Emergency**: If you exceed limits, you can:
   - Wait for monthly reset
   - Increase quotas in Google Cloud Console
   - Create a new API key with higher limits

## 🚀 Testing

After setup, test the configuration:

1. **Test Map View**:
   - Go to `/map` page
   - Map should load with markers

2. **Test Street View**:
   - Go to `/streetview` page
   - Enter a location and analyze
   - Check `backend/google_maps_usage.json` - count should increase

3. **Test Limit Protection**:
   - Manually edit `google_maps_usage.json` to set `monthly_calls: 25000`
   - Try to analyze a Street View image
   - Should get error: "Monthly API limit reached"

## 📝 Usage Statistics

To view current usage programmatically:

```python
from app.services.usage_tracker import UsageTracker

usage = UsageTracker.get_current_usage()
print(f"Calls this month: {usage['monthly_calls']}/{usage['limit']}")
print(f"Remaining: {usage['remaining']}")
print(f"Usage: {usage['percentage']:.1f}%")
```

## 🔐 Security Best Practices

1. **Restrict API Key** (Recommended):
   - Go to Google Cloud Console → **APIs & Services** → **Credentials**
   - Edit your API key
   - Set **Application restrictions** (HTTP referrers, IP addresses)
   - Set **API restrictions** (only enable Maps JavaScript API and Street View Static API)

2. **Monitor Usage**:
   - Check Google Cloud Console billing regularly
   - Set up budget alerts

3. **Keep Key Private**:
   - Never commit `.env` to git (already configured)
   - Don't share API key publicly
   - Rotate key if accidentally exposed

## 📚 Resources

- [Google Maps Platform Pricing](https://developers.google.com/maps/billing-and-pricing/pricing)
- [Setting API Quotas](https://cloud.google.com/apis/docs/capping-api-usage)
- [API Key Best Practices](https://developers.google.com/maps/api-security-best-practices)
