# Complete Training Guide for RoadIQ Custom Model

## Overview

This guide will walk you through training a custom YOLOv8 model specifically for road damage detection (potholes, cracks, patches, lane fade).

## Step 1: Get a Dataset

### Option A: RDD2020 Dataset (Recommended)

**RDD2020** is a popular road damage dataset with annotations in multiple formats.

1. **Download the dataset:**
   ```bash
   # Clone the repository
   git clone https://github.com/sekilab/RoadDamageDetector.git
   cd RoadDamageDetector
   ```

2. **Or download directly:**
   - Visit: https://github.com/sekilab/RoadDamageDetector
   - Download the dataset files
   - Extract to a folder

3. **Check the format:**
   - RDD2020 may come in COCO format or other formats
   - You'll need to convert it to YOLO format (see Step 2)

### Option B: Other Public Datasets

- **CRACK500**: https://github.com/fyangneil/pavement-crack-detection
- **GPR (Global Road Damage Dataset)**: https://github.com/sekilab/GlobalRoadDamageDataset
- **Search Kaggle**: https://www.kaggle.com/datasets (search "road damage", "pothole detection")

### Option C: Create Your Own Dataset

1. Collect images of roads with damage
2. Annotate using tools like:
   - **LabelImg**: https://github.com/heartexlabs/labelImg (supports YOLO format)
   - **Roboflow**: https://roboflow.com (web-based, can export to YOLO)
   - **CVAT**: https://cvat.org (more advanced)

## Step 2: Prepare Dataset in YOLO Format

Your dataset must be in this structure:

```
road_damage_dataset/
  train/
    images/
      img001.jpg
      img002.jpg
      ...
    labels/
      img001.txt
      img002.txt
      ...
  val/
    images/
      img101.jpg
      ...
    labels/
      img101.txt
      ...
  data.yaml
```

### Label Format

Each `.txt` file should contain one line per detection:
```
class_id center_x center_y width height
```

- All values are **normalized** (0.0 to 1.0)
- **class_id**: 0=pothole, 1=crack, 2=patch, 3=lane_fade
- **center_x, center_y**: Center of bounding box (normalized)
- **width, height**: Size of bounding box (normalized)

**Example label file:**
```
0 0.5 0.5 0.2 0.2
1 0.3 0.7 0.15 0.1
```

### Converting from COCO Format

If your dataset is in COCO format, use the conversion script:

```bash
cd backend
source venv/bin/activate
python scripts/prepare_dataset.py \
  --format coco \
  --coco-json /path/to/annotations.json \
  --images-dir /path/to/images \
  --output ./datasets/road_damage_yolo \
  --split 0.8
```

### Creating Dataset Structure Manually

If you're starting from scratch:

```bash
cd backend
source venv/bin/activate
python scripts/prepare_dataset.py \
  --format structure \
  --output ./datasets/road_damage_yolo
```

Then:
1. Copy your images to `train/images/` and `val/images/`
2. Create corresponding label files in `train/labels/` and `val/labels/`
3. Use LabelImg or similar tool to annotate

## Step 3: Verify Dataset

Before training, verify your dataset:

1. **Check structure:**
   ```bash
   ls -R datasets/road_damage_yolo/
   ```

2. **Check label files:**
   ```bash
   # View a sample label
   cat datasets/road_damage_yolo/train/labels/img001.txt
   ```

3. **Verify data.yaml:**
   ```bash
   cat datasets/road_damage_yolo/data.yaml
   ```

Should look like:
```yaml
path: /absolute/path/to/dataset
train: train/images
val: val/images
names:
  0: pothole
  1: crack
  2: patch
  3: lane_fade
```

## Step 4: Train the Model

### Basic Training

```bash
cd /Users/vishalm/Desktop/RoadIQ/road-iq/backend
source venv/bin/activate

python train_model.py \
  --dataset ./datasets/road_damage_yolo \
  --epochs 100
```

### Advanced Training (Recommended)

```bash
python train_model.py \
  --dataset ./datasets/road_damage_yolo \
  --model-size s \
  --epochs 150 \
  --batch 16 \
  --imgsz 640
```

**Parameters:**
- `--dataset`: Path to your YOLO dataset
- `--model-size`: `n` (nano, fastest) to `x` (xlarge, most accurate)
  - Start with `s` (small) for good balance
- `--epochs`: Number of training iterations (100-200 recommended)
- `--batch`: Batch size (depends on GPU memory, 8-32)
- `--imgsz`: Image size (640 is standard, 1280 for better accuracy)

### Training Tips

1. **Start small**: Use `--model-size n` and `--epochs 50` for quick tests
2. **Monitor training**: Check `runs/detect/road_damage/` for:
   - Training curves
   - Validation metrics
   - Sample predictions
3. **Adjust batch size**: If you get "out of memory", reduce `--batch`
4. **More epochs**: If validation loss is still decreasing, train longer

## Step 5: Use Your Trained Model

After training completes:

1. **Model location**: The best model is saved to `backend/models/yolov8.pt`

2. **Restart backend:**
   ```bash
   # Stop current server (Ctrl+C)
   uvicorn app.main:app --reload
   ```

3. **Test it:**
   - Upload a road image
   - Check if detections are accurate
   - Adjust confidence threshold in `.env` if needed

## Step 6: Evaluate and Improve

### Check Training Results

```bash
# View training results
ls -la runs/detect/road_damage/
```

Look for:
- `results.png`: Training curves
- `confusion_matrix.png`: Classification accuracy
- `val_batch0_pred.jpg`: Sample predictions

### Improve Model

1. **More data**: Add more training images
2. **Better annotations**: Ensure labels are accurate
3. **Data augmentation**: YOLOv8 does this automatically
4. **Longer training**: Increase epochs if loss is still decreasing
5. **Larger model**: Try `--model-size m` or `l` for better accuracy

## Troubleshooting

### "Out of memory" error
- Reduce `--batch` size (try 8, 4, or 2)
- Reduce `--imgsz` (try 416 instead of 640)

### Poor accuracy
- Check your labels are correct
- Ensure you have enough training data (100+ images minimum)
- Try training longer (more epochs)
- Use a larger model size

### No detections
- Model may need more training
- Check confidence threshold (lower it in `.env`)
- Verify your dataset has the correct class labels

### Training is slow
- Use smaller model (`--model-size n`)
- Reduce image size (`--imgsz 416`)
- Use GPU if available (YOLOv8 will auto-detect)

## Next Steps

1. **Fine-tune**: Adjust hyperparameters based on results
2. **Export**: Convert model to different formats if needed
3. **Deploy**: Use the trained model in production
4. **Monitor**: Track model performance on real data

## Resources

- **YOLOv8 Docs**: https://docs.ultralytics.com
- **RDD2020 Paper**: Search for "Road Damage Detection and Classification" papers
- **LabelImg Tutorial**: https://github.com/heartexlabs/labelImg

Good luck with training! 🚀
