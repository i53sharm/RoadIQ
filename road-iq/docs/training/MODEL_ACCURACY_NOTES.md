# Model Accuracy & False Positive Reduction

## Current Issue: False Positives

The model is detecting potholes on healthy roads when there are none. This is a common problem in ML models.

## Solution Applied: Increased Confidence Threshold

**Changed from**: `CONF_THRESHOLD=0.25` (25%)  
**Changed to**: `CONF_THRESHOLD=0.5` (50%)

### What This Means

- **Before**: Any detection with ≥25% confidence was accepted → More false positives
- **Now**: Only detections with ≥50% confidence are accepted → Fewer false positives

### Trade-offs

- **Lower threshold (0.25-0.4)**: 
  - ✅ Catches more real potholes
  - ❌ More false positives (shadows, textures, markings)

- **Higher threshold (0.5-0.7)**:
  - ✅ Fewer false positives
  - ❌ Might miss some real potholes with low confidence

- **Very high threshold (0.7-0.9)**:
  - ✅ Very few false positives
  - ❌ May miss many real detections

## Current Settings

```env
CONF_THRESHOLD=0.5  # 50% confidence minimum
```

## Adjusting the Threshold

You can adjust `CONF_THRESHOLD` in `.env`:

- **More aggressive (fewer false positives)**: `0.6` or `0.7`
- **More sensitive (catch more real potholes)**: `0.4` or `0.35`
- **Current balanced setting**: `0.5`

## Why False Positives Happen

The model may confuse:
- **Shadows** → Look like dark potholes
- **Road markings** → Texture similar to cracks/potholes
- **Pavement texture** → Natural patterns mistaken for damage
- **Reflections** → Shiny spots on roads
- **Patches/repairs** → Different colored asphalt

## Long-term Solutions

### 1. Improve Training Data
- Add more "negative" examples (healthy roads)
- Increase training data diversity
- Balance the dataset (equal healthy vs damaged roads)

### 2. Data Augmentation
- Train with variations of lighting, shadows, angles
- Helps model generalize better

### 3. Post-Processing Filters
- Filter out very small detections
- Filter detections with unusual aspect ratios
- Use NMS (Non-Maximum Suppression) with stricter thresholds

### 4. Per-Class Thresholds
- Different thresholds for potholes vs cracks
- Potholes might need higher confidence (they're more obvious)

## Testing the New Threshold

1. **Test on the same healthy road image**:
   - Should show fewer (or zero) false detections
   - If still too many, increase to `0.6` or `0.7`

2. **Test on a road with actual potholes**:
   - Should still detect real potholes (they usually have high confidence)
   - If missing real potholes, lower to `0.4` or `0.45`

## Monitoring

Check the confidence values of detections:
- In the database: `detections.confidence` column
- On the frontend: Detection overlay shows confidence
- In logs: Backend logs detection counts

If you see many detections with 0.25-0.49 confidence on healthy roads, the threshold increase should help.

## Next Steps

1. **Test with new threshold** (0.5) on both healthy and damaged roads
2. **Adjust if needed** - Find the sweet spot for your use case
3. **Consider per-class thresholds** if potholes and cracks need different sensitivity
4. **Retrain model** if false positives persist (add more training data)
