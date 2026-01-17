# Training Workflow: From Training to Production

## Overview

This document explains the complete workflow for training the model and preparing it for production/commit.

## 📋 Workflow Steps

### Phase 1: Training (Local Development)

During training, you'll have these files (NOT committed to git):

```
backend/
├── datasets/              # ~58MB - Training dataset
├── runs/                  # ~200-500MB - Training outputs, checkpoints
├── logs/                  # ~1-10MB - Training logs
├── yolov8n.pt            # ~6MB - Base model (downloaded)
├── yolov8s.pt            # ~22MB - Base model (if used)
└── models/
    └── yolov8.pt         # ~6-25MB - Final trained model (KEEP THIS)
```

**These are excluded from git via `.gitignore`**

### Phase 2: After Training Completes

Once training is done and you have a final model:

1. **Verify the model works:**
   ```bash
   cd backend
   source venv/bin/activate
   python -c "from ultralytics import YOLO; model = YOLO('models/yolov8.pt'); print('✓ Model loaded successfully')"
   ```

2. **Test the model on a sample image:**
   ```bash
   python -c "from ultralytics import YOLO; model = YOLO('models/yolov8.pt'); results = model('path/to/test/image.jpg'); print(results)"
   ```

### Phase 3: Cleanup Before Commit

**Delete training artifacts** (keep only the final model):

```bash
cd backend
./cleanup_training.sh
```

This script will:
- ✅ Keep: `models/yolov8.pt` (final trained model)
- ❌ Delete: `runs/` (training outputs)
- ❌ Delete: `logs/` (training logs)
- ❌ Delete: `datasets/` (training dataset)
- ❌ Delete: Intermediate model files (`yolov8n.pt`, `yolov8s.pt`, etc.)

### Phase 4: Commit Final Model

After cleanup, commit the final model:

```bash
# Verify what will be committed
git status

# Should show:
#   models/yolov8.pt (new file, ~6-25MB)

# Commit the final model
git add models/yolov8.pt
git commit -m "Add trained YOLOv8 model for road damage detection

- Model trained on 532 training images, 133 validation images
- Classes: pothole, crack, patch, lane_fade
- Training completed: [DATE]
- Final mAP50: [METRIC] (if known)"

# Push to repository
git push origin [your-branch]
```

## 📦 What Gets Committed

### ✅ Committed to Git:
- `models/yolov8.pt` - Final trained model (~6-25MB)
- All code, documentation, scripts
- Migration files
- Configuration files (except `.env`)

### ❌ NOT Committed (via `.gitignore`):
- `datasets/` - Training dataset (too large, ~58MB)
- `runs/` - Training outputs (too large, ~200-500MB)
- `logs/` - Training logs
- Intermediate model files (`yolov8n.pt`, `yolov8s.pt`, etc.)
- `.env` - Environment variables (sensitive)

## 🔄 Re-training Workflow

If you need to retrain:

1. **Get the dataset again** (from collaborator, Google Drive, etc.)
2. **Place in:** `backend/datasets/road_damage_yolo/`
3. **Run training:** `./start_training.sh`
4. **After training:** Run cleanup script
5. **Commit new model:** Replace old `models/yolov8.pt`

## 📊 Model File Sizes

| File | Size | Status |
|------|------|--------|
| `models/yolov8.pt` (final) | ~6-25MB | ✅ Committed |
| `yolov8n.pt` (base) | ~6MB | ❌ Not committed |
| `yolov8s.pt` (base) | ~22MB | ❌ Not committed |
| `runs/` (training) | ~200-500MB | ❌ Not committed |
| `datasets/` | ~58MB | ❌ Not committed |

## ⚠️ Important Notes

1. **Model Size:** The final model (`models/yolov8.pt`) is typically 6-25MB, which is acceptable for git. If it's larger, consider using Git LFS.

2. **Backup:** Before cleanup, consider backing up:
   - The final model: `cp models/yolov8.pt models/yolov8.pt.backup`
   - Training results: `cp -r runs/ runs_backup/` (if you want to keep them)

3. **Collaboration:** 
   - Dataset should be shared separately (see `DATASET_SETUP.md`)
   - Final model is in git, so collaborators get it automatically
   - They can retrain if needed using the same workflow

4. **Production:**
   - The final `models/yolov8.pt` is what gets deployed
   - Backend loads it from `models/yolov8.pt`
   - No need for datasets or training artifacts in production

## 🚀 Quick Reference

```bash
# After training completes:
cd backend
./cleanup_training.sh

# Verify model
python -c "from ultralytics import YOLO; YOLO('models/yolov8.pt')"

# Commit
git add models/yolov8.pt
git commit -m "Add trained model"
git push
```
