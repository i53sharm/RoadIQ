# Quick fix: Downgrade PyTorch to 2.5.x which doesn't have this issue
# Or update ultralytics to latest version
import subprocess
import sys

print("Installing compatible PyTorch version...")
subprocess.check_call([sys.executable, "-m", "pip", "install", "torch==2.5.1", "torchvision==0.20.1", "--upgrade"])
print("✓ PyTorch downgraded to 2.5.1")
