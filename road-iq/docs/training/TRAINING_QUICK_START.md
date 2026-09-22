# Quick Start: Train Your Road Damage Model

## Overview

This guide will help you train a YOLOv8 model specifically for road damage detection (potholes, cracks, patches, lane fade).

**Time estimate**: 2-4 hours (depending on dataset size and GPU)

## Step 1: Get a Dataset

You need a dataset with road damage images and annotations. Here are your options:

### Option A: Download RDD2020 (Recommended for beginners)

1. **Download RDD2020 dataset:**
   ```bash
   # Create a datasets directory
   mkdir -p ~/datasets
   cd ~/datasets
   
   # Clone or download RDD2020
   git clone https://github.com/sekilab/RoadDamageDetector.git
   cd RoadDamageDetector
   ```

2. **Check what format it's in:**
   - RDD2020 usually comes in COCO JSON format
   - You'll need to convert it to YOLO format (see Step 2)

### Option B: Use Roboflow (Easiest - Pre-formatted)

1. Go to https://roboflow.com
2. Search for "road damage" or "pothole detection" datasets
3. Download in YOLOv8 format
4. Extract to `backend/datasets/road_damage_yolo/`

**⚠️ Note:** If you're a collaborator, the dataset may already be prepared. Check with the team or see `DATASET_SETUP.md` for instructions on getting the existing dataset.

### Option C: Use Kaggle

1. Go to https://www.kaggle.com/datasets
2. Search for "road damage", "pothole", or "crack detection"
3. Download and convert to YOLO format

### Option D: Create Your Own

1. Collect road images with damage
2. Use **LabelImg** (https://github.com/heartexlabs/labelImg) to annotate
3. Export in YOLO format

## Step 2: Prepare Dataset in YOLO Format

Your dataset must follow this structure:

```
road_damage_dataset/
  train/
    images/
      img001.jpg
      img002.jpg
    labels/
      img001.txt
      img002.txt
  val/
    images/
      img101.jpg
    labels/
      img101.txt
  data.yaml
```

### Label Format

Each `.txt` file contains one line per detection:
```
class_id center_x center_y width height
```

- All values normalized (0.0 to 1.0)
- **Class IDs**: 0=pothole, 1=crack, 2=patch, 3=lane_fade

**Example** (`img001.txt`):
```
0 0.5 0.5 0.2 0.2
1 0.3 0.7 0.15 0.1
```
This means:
- Pothole at center (0.5, 0.5) with size 0.2x0.2
- Crack at (0.3, 0.7) with size 0.15x0.1

### Converting COCO to YOLO

If you have a COCO format dataset, use the conversion script:

```bash
cd /Users/ishaansharma/projects/RoadIQ/road-iq/backend
source venv/bin/activate

python scripts/prepare_dataset.py \
  --format coco \
  --coco-json /path/to/annotations.json \
  --images-dir /path/to/images \
  --output ./datasets/road_damage_yolo \
  --split 0.8
```

This will:
- Convert COCO annotations to YOLO format
- Split into train/val (80/20)
- Create the proper directory structure
- Generate `data.yaml`

## Step 3: Verify Your Dataset

Before training, make sure everything is correct:

```bash
cd /Users/ishaansharma/projects/RoadIQ/road-iq/backend

# Check structure
ls -R datasets/road_damage_yolo/

# Check a sample label
cat datasets/road_damage_yolo/train/labels/*.txt | head -5

# Verify data.yaml exists
cat datasets/road_damage_yolo/data.yaml
```

The `data.yaml` should look like:
```yaml
path: /absolute/path/to/datasets/road_damage_yolo
train: train/images
val: val/images
names:
  0: pothole
  1: crack
  2: patch
  3: lane_fade
```

## Step 4: Train the Model

### Quick Test (Fast, less accurate)

Good for testing if everything works:

```bash
cd /Users/ishaansharma/projects/RoadIQ/road-iq/backend
source venv/bin/activate

python train_model.py \
  --dataset ./datasets/road_damage_yolo \
  --model-size n \
  --epochs 50 \
  --batch 8
```

### Recommended Training (Better accuracy)

```bash
python train_model.py \
  --dataset ./datasets/road_damage_yolo \
  --model-size s \
  --epochs 150 \
  --batch 16 \
  --imgsz 640
```

### Full Training (Best accuracy, slower)

```bash
python train_model.py \
  --dataset ./datasets/road_damage_yolo \
  --model-size m \
  --epochs 200 \
  --batch 16 \
  --imgsz 640
```

### Parameters Explained

- `--dataset`: Path to your YOLO dataset directory
- `--model-size`: 
  - `n` = nano (fastest, ~6MB, less accurate)
  - `s` = small (good balance, ~22MB)
  - `m` = medium (better accuracy, ~52MB)
  - `l` = large (high accuracy, ~87MB)
  - `x` = xlarge (best, ~136MB, slowest)
- `--epochs`: Number of training iterations (50-200)
- `--batch`: Images per batch (8-32, depends on GPU memory)
- `--imgsz`: Image size (640 is standard, 1280 for better accuracy)

## Step 5: Monitor Training

While training, you'll see:
- Progress bars
- Loss values (should decrease)
- Validation metrics

Training results are saved to: `backend/runs/detect/road_damage/`

Check:
- `results.png` - Training curves
- `confusion_matrix.png` - Classification accuracy
- `val_batch0_pred.jpg` - Sample predictions

## Step 6: Use Your Trained Model

After training completes:

1. **Model is automatically saved** to `backend/models/yolov8.pt`

2. **Restart your backend:**
   ```bash
   # Stop current server (Ctrl+C)
   cd backend
   source venv/bin/activate
   uvicorn app.main:app --reload
   ```

3. **Test it:**
   - Upload a road image
   - Check if detections are accurate
   - Adjust `CONF_THRESHOLD` in `.env` if needed (default: 0.25)

## Troubleshooting

### "Out of memory" error
```bash
# Reduce batch size
--batch 4  # or even 2

# Or reduce image size
--imgsz 416
```

### Training is too slow
```bash
# Use smaller model
--model-size n

# Reduce epochs for testing
--epochs 50
```

### Poor accuracy
- Check your labels are correct
- Ensure you have enough data (100+ images minimum per class)
- Train longer (more epochs)
- Use larger model size

### No detections after training
- Lower confidence threshold in `.env`: `CONF_THRESHOLD=0.15`
- Check if your dataset classes match (0=pothole, 1=crack, etc.)
- Model may need more training

## Example: Complete Workflow

```bash
# 1. Navigate to backend
cd /Users/ishaansharma/projects/RoadIQ/road-iq/backend
source venv/bin/activate

# 2. Prepare dataset (if converting from COCO)
python scripts/prepare_dataset.py \
  --format coco \
  --coco-json ~/datasets/RoadDamageDetector/annotations.json \
  --images-dir ~/datasets/RoadDamageDetector/images \
  --output ./datasets/road_damage_yolo

# 3. Train model
python train_model.py \
  --dataset ./datasets/road_damage_yolo \
  --model-size s \
  --epochs 150 \
  --batch 16

# 4. After training, restart backend
# (Model is automatically saved to models/yolov8.pt)
uvicorn app.main:app --reload
```

## Next Steps

1. **Evaluate**: Check training results in `runs/detect/road_damage/`
2. **Fine-tune**: Adjust parameters and retrain if needed
3. **Test**: Upload real road images and verify accuracy
4. **Improve**: Add more training data if accuracy is low

## Resources

- **YOLOv8 Docs**: https://docs.ultralytics.com
- **RDD2020**: https://github.com/sekilab/RoadDamageDetector
- **LabelImg**: https://github.com/heartexlabs/labelImg
- **Roboflow**: https://roboflow.com (for datasets and conversion tools)

Good luck! 🚀
