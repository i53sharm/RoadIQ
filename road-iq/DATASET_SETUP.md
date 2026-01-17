# Dataset Setup Instructions

## ⚠️ Important: Dataset Not in Git

The dataset folder (`backend/datasets/road_damage_yolo/`) is **NOT** committed to git because it's too large (~58MB with 532 training images + 133 validation images).

## 📦 How to Get the Dataset

### Option 1: Get from Collaborator (Recommended)

**Contact Ishaan** to get the dataset. You can:

1. **Share via Google Drive / Dropbox:**
   - Ishaan can upload the `datasets/road_damage_yolo/` folder
   - Download and extract to: `road-iq/backend/datasets/road_damage_yolo/`

2. **Share via USB/External Drive:**
   - Copy the entire `datasets/road_damage_yolo/` folder

3. **Share via Git LFS (if set up):**
   - If Git LFS is configured, dataset can be shared that way

### Option 2: Download from Original Source

If the dataset came from Roboflow or another source:

1. **If from Roboflow:**
   - Go to your Roboflow project
   - Export in YOLOv8 format
   - Extract to `road-iq/backend/datasets/road_damage_yolo/`

2. **If from another source:**
   - Download the original dataset
   - Convert to YOLO format (see below)

## 📁 Required Dataset Structure

Once you have the dataset, it should look like this:

```
road-iq/backend/datasets/road_damage_yolo/
├── train/
│   ├── images/
│   │   ├── img001.jpg
│   │   ├── img002.jpg
│   │   └── ... (532 images)
│   └── labels/
│       ├── img001.txt
│       ├── img002.txt
│       └── ... (532 label files)
├── val/
│   ├── images/
│   │   ├── img101.jpg
│   │   └── ... (133 images)
│   └── labels/
│       ├── img101.txt
│       └── ... (133 label files)
├── data.yaml
└── README.md
```

## ✅ Verify Dataset Setup

After placing the dataset, verify it's correct:

```bash
cd road-iq/backend

# Check structure
ls -la datasets/road_damage_yolo/
ls datasets/road_damage_yolo/train/images/ | wc -l  # Should show ~532
ls datasets/road_damage_yolo/val/images/ | wc -l    # Should show ~133

# Check data.yaml exists
cat datasets/road_damage_yolo/data.yaml
```

The `data.yaml` should contain:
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

## 🚀 Start Training

Once the dataset is in place:

```bash
cd road-iq/backend
source venv/bin/activate  # or create venv if needed
pip install -r requirements.txt

# Start training (M3 MacBook - use batch size 8-16)
BATCH=8 ./start_training.sh
```

## 📝 Dataset Details

- **Training images**: 532
- **Validation images**: 133
- **Classes**: pothole, crack, patch, lane_fade
- **Format**: YOLOv8
- **Size**: ~58MB total

## 🔄 If You Need to Reorganize Dataset

If you have a dataset in a different format, use the reorganization script:

```bash
cd road-iq/backend
./reorganize_dataset.sh /path/to/your/dataset
```

This will convert it to the required YOLO format structure.

## ❓ Questions?

If you're having trouble getting the dataset:
1. Contact Ishaan for the dataset file
2. Check `TRAINING_QUICK_START.md` for alternative dataset sources
3. See `backend/datasets/road_damage_yolo/README.md` for more details
