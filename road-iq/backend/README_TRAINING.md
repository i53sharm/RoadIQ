# Training a Custom YOLOv8 Model for Road Damage Detection

## Quick Start

### Option 1: Use a Public Dataset

1. **Download a road damage dataset** (recommended: RDD2020 or similar)
   - RDD2020: https://github.com/sekilab/RoadDamageDetector
   - Convert to YOLO format if needed

2. **Prepare your dataset in YOLO format:**
   ```
   dataset/
     train/
       images/
         img1.jpg
         img2.jpg
       labels/
         img1.txt
         img2.txt
     val/
       images/
       labels/
     data.yaml
   ```

3. **Label format** (each .txt file corresponds to an image):
   ```
   class_id center_x center_y width height
   ```
   - All values normalized (0-1)
   - Classes: 0=pothole, 1=crack, 2=patch, 3=lane_fade

4. **Train the model:**
   ```bash
   cd backend
   source venv/bin/activate
   python train_model.py --dataset /path/to/your/dataset --epochs 100
   ```

### Option 2: Use Mock Mode (For Testing)

If you don't have a dataset yet, you can use mock mode to test the system:

```bash
# Set environment variable
export USE_MOCK_INFERENCE=true

# Restart backend
uvicorn app.main:app --reload
```

Mock mode will return sample detections so you can test the UI.

## Dataset Sources

### Public Datasets:

1. **RDD2020 (Road Damage Dataset 2020)**
   - Link: https://github.com/sekilab/RoadDamageDetector
   - Contains: Crack, Pothole, Patch
   - Format: May need conversion to YOLO format

2. **CRACK500**
   - Link: https://github.com/fyangneil/pavement-crack-detection
   - Contains: Crack detection

3. **GPR (Global Road Damage Dataset)**
   - Link: https://github.com/sekilab/GlobalRoadDamageDataset
   - Contains: Multiple damage types

### Converting Datasets to YOLO Format

If you have a dataset in another format (COCO, Pascal VOC, etc.), you'll need to convert it. You can use tools like:

- `roboflow` (has conversion tools)
- Custom scripts (many available on GitHub)

## Training Parameters

- **Model Size**: Choose based on your needs
  - `n` (nano): Fastest, smallest, least accurate
  - `s` (small): Good balance
  - `m` (medium): Better accuracy
  - `l` (large): High accuracy
  - `x` (xlarge): Best accuracy, slowest

- **Epochs**: Start with 100, increase if needed
- **Batch Size**: Depends on your GPU memory (16 is a good default)
- **Image Size**: 640 is standard, can go up to 1280 for better accuracy

## Example Training Command

```bash
python train_model.py \
  --dataset ./datasets/rdd2020 \
  --model-size s \
  --epochs 150 \
  --batch 16 \
  --imgsz 640
```

## After Training

The trained model will be saved to `backend/models/yolov8.pt`. Restart your backend server to use it.

## Troubleshooting

- **Out of memory**: Reduce batch size or image size
- **Poor accuracy**: 
  - Use a larger model size
  - Train for more epochs
  - Check your dataset quality
  - Ensure labels are correct
- **No detections**: Model may need more training or better dataset
