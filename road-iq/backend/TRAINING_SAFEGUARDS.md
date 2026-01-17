# Training Safeguards - Preventing Training Stops

## ✅ Safeguards Implemented

### 1. **Checkpoint Saving**
- **Automatic checkpoints**: Saved every 10 epochs (`save_period=10`)
- **Location**: `runs/detect/road_damage/weights/last.pt`
- **Resume capability**: Training can resume from last checkpoint

### 2. **Robust Process Management**
- **Background execution**: Training runs with `nohup` - persists even if terminal closes
- **Process isolation**: Uses new session to prevent signal interference
- **Logging**: All output saved to timestamped log files in `logs/`

### 3. **Error Handling**
- **Signal handlers**: Gracefully handles SIGINT/SIGTERM
- **Exception catching**: Errors are logged, checkpoint preserved
- **Auto-recovery**: Can resume from checkpoint if training stops

### 4. **Monitoring Tools**
- **Status checker**: `./check_training.sh` - quick status check
- **Log monitoring**: `tail -f logs/training_*.log` - real-time progress

## 🚀 Usage

### Start Training
```bash
cd backend
./start_training.sh
```

The script will:
- Check if training is already running (prevents duplicates)
- Detect existing checkpoints and offer to resume
- Start training in background
- Save all output to timestamped log file

### Check Status
```bash
./check_training.sh
```

Shows:
- Whether training is running
- Process ID and resource usage
- Latest log output
- Current progress

### Monitor Progress
```bash
# Real-time log monitoring
tail -f logs/training_*.log

# Or find latest log
tail -f $(ls -t logs/training_*.log | head -1)
```

### Stop Training
```bash
# Graceful stop (saves checkpoint)
pkill -f train_model.py

# Or kill specific PID
kill <PID>
```

### Resume Training
```bash
# Simply run start script again - it will detect checkpoint
./start_training.sh
```

## 📊 What Happens If Training Stops

### Scenario 1: Terminal Closes
- ✅ Training continues (runs in background with nohup)
- ✅ Logs still being written
- ✅ Checkpoints still being saved

### Scenario 2: System Restart/Crash
- ✅ Last checkpoint saved (every 10 epochs)
- ✅ Can resume from checkpoint
- ✅ Progress not lost (up to last checkpoint)

### Scenario 3: Manual Stop (Ctrl+C)
- ✅ Signal handler saves checkpoint
- ✅ Can resume with `./start_training.sh`

### Scenario 4: Out of Memory
- ⚠️ Training may crash
- ✅ Last checkpoint preserved
- ✅ Can resume (may need to reduce batch size)

## 🔧 Configuration

### Adjust Checkpoint Frequency
Edit `train_model.py`, line with `save_period`:
```python
'save_period': 10,  # Change to 5 for more frequent saves
```

### Change Training Parameters
Edit `start_training.sh` or set environment variables:
```bash
export EPOCHS=200
export BATCH=8
export MODEL_SIZE=m
./start_training.sh
```

## 📝 Log Files

- **Location**: `backend/logs/training_YYYYMMDD_HHMMSS.log`
- **Contains**: All training output, errors, progress
- **Rotation**: New file for each training start

## ⚠️ Important Notes

1. **Checkpoint Frequency**: Checkpoints saved every 10 epochs. If training stops between checkpoints, you'll lose up to 10 epochs of progress.

2. **Disk Space**: Checkpoints can be large (~50-200MB). Ensure sufficient disk space.

3. **Resume Limitation**: YOLOv8 resume works best when training parameters match. Don't change batch size, image size, or model architecture when resuming.

4. **Multiple Runs**: Each run creates a new directory (`road_damage`, `road_damage2`, etc.). The latest checkpoint is in the most recent directory.

## 🎯 Best Practices

1. **Monitor Regularly**: Check status every few hours
2. **Keep Terminal Open**: Not required, but helpful for monitoring
3. **Check Disk Space**: Ensure 5-10GB free for checkpoints and logs
4. **Don't Interrupt**: Let training complete naturally when possible
5. **Save Checkpoints**: Copy important checkpoints to backup location

## 🆘 Troubleshooting

### Training Not Starting
```bash
# Check if already running
./check_training.sh

# Check for errors in log
tail -50 logs/training_*.log
```

### Can't Resume
```bash
# Check checkpoint exists
ls -la runs/detect/road_damage*/weights/last.pt

# Manually resume
python train_model.py --dataset ./datasets/road_damage_yolo --resume
```

### Process Stuck
```bash
# Check process
ps aux | grep train_model

# Force kill if needed
pkill -9 -f train_model.py
```
