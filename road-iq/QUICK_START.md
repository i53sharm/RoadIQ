# Quick Start Guide

## Option 1: Use Mock Mode (Immediate Testing)

If you want to test the system immediately without training a model:

1. **Update your `.env` file** (in project root):
   ```bash
   USE_MOCK_INFERENCE=true
   ```

2. **Restart your backend:**
   ```bash
   cd backend
   source venv/bin/activate
   uvicorn app.main:app --reload
   ```

3. **Upload an image** - You'll see sample detections (mock pothole and crack)

⚠️ **Note**: Mock mode returns fake detections for UI testing only. For real analysis, you need a trained model.

## Option 2: Train a Custom Model

### Step 1: Get a Dataset

**Recommended: RDD2020 Dataset**
- Download from: https://github.com/sekilab/RoadDamageDetector
- Or use other road damage datasets (see `backend/README_TRAINING.md`)

### Step 2: Prepare Dataset in YOLO Format

Your dataset should look like:
```
dataset/
  train/
    images/
      img1.jpg
      img2.jpg
    labels/
      img1.txt  # YOLO format: class_id center_x center_y width height
      img2.txt
  val/
    images/
    labels/
```

**Label format** (each .txt file):
- One line per detection
- Format: `class_id center_x center_y width height`
- All values normalized (0-1)
- Classes: `0=pothole, 1=crack, 2=patch, 3=lane_fade`

### Step 3: Train the Model

```bash
cd backend
source venv/bin/activate

# Train with default settings
python train_model.py --dataset /path/to/your/dataset

# Or with custom settings
python train_model.py \
  --dataset /path/to/your/dataset \
  --model-size s \
  --epochs 150 \
  --batch 16
```

### Step 4: Use the Trained Model

After training, the model will be saved to `backend/models/yolov8.pt`. Restart your backend to use it.

## Option 3: Download Pre-trained Base Model

If you just want to get the system running (but won't detect road damage accurately):

```bash
cd backend
source venv/bin/activate
python download_model.py
```

This downloads a general-purpose YOLOv8 model. It will run but won't detect road damage well.

## Troubleshooting

- **"Model not found"**: Either enable mock mode or download/train a model
- **Training fails**: Check dataset format, ensure labels are correct
- **No detections**: Model needs training on road damage data

For detailed training instructions, see `backend/README_TRAINING.md`.
