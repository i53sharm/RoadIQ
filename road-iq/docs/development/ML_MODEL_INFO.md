# ML Model Setup - Current Status

## ✅ What's Configured

- **Model File**: `backend/models/yolov8.pt` (6.2MB) - Downloaded ✓
- **Mock Inference**: Disabled ✓
- **Model Type**: YOLOv8n (nano) - General-purpose model

## ⚠️ Important Limitation

**The current model is a general-purpose YOLOv8 model trained on COCO dataset.**

This means:
- ❌ It will NOT detect road damage (potholes, cracks, patches, lane fade) accurately
- ✅ It will run inference and give different results per image
- ⚠️ Detections will be for common objects (people, cars, etc.), not road damage

## For Real Road Damage Detection

You need a **custom-trained model** on road damage datasets. Options:

### Option 1: Use Pre-trained Road Damage Model

If you have access to a pre-trained road damage detection model:
1. Place it at `backend/models/yolov8.pt` (replace the current file)
2. Ensure it's trained on classes: `pothole`, `crack`, `patch`, `lane_fade`
3. Restart the backend

### Option 2: Train Your Own Model

See `backend/README_TRAINING.md` for full instructions.

**Quick steps:**
1. Get a road damage dataset (e.g., RDD2020)
2. Format it in YOLO format
3. Run training:
   ```bash
   cd backend
   source venv/bin/activate
   python train_model.py --dataset /path/to/dataset
   ```

### Option 3: Use Public Road Damage Models

Search for pre-trained road damage detection models:
- RDD2020 challenge winners
- Public repositories with trained weights
- Research papers with model checkpoints

## Current Behavior

With the current general-purpose model:
- ✅ System runs without errors
- ✅ Different images give different results
- ❌ Results won't be accurate for road damage
- ⚠️ You may see detections for objects, not road damage

## Testing

To test that the model is working:
1. Upload an image with clear objects (cars, people, etc.)
2. You should see detections (though not road damage)
3. Each image will give different results

## Next Steps

1. **For Development/Testing**: Current setup is fine - you can test the full pipeline
2. **For Production**: Train or obtain a road damage-specific model
3. **For Demo**: Consider keeping mock mode for consistent demo results
