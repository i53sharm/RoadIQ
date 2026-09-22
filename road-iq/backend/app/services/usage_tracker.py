"""
Usage tracking service for Google Maps API calls.
Tracks API usage and provides warnings when approaching limits.
"""
from typing import Optional, Tuple
from datetime import datetime, timedelta
from pathlib import Path
import json
from app.core.logging import logger


class UsageTracker:
    """Track Google Maps API usage to prevent exceeding quotas."""
    
    # Configuration
    MONTHLY_LIMIT = 25000  # Hard limit - stop making calls after this
    WARNING_THRESHOLD = 20000  # Warn when reaching this (80% of limit)
    
    _usage_file: Path = None
    
    @classmethod
    def get_usage_file(cls) -> Path:
        """Get path to usage tracking file."""
        if cls._usage_file is None:
            # Store in backend directory
            backend_dir = Path(__file__).parent.parent.parent
            cls._usage_file = backend_dir / "google_maps_usage.json"
        return cls._usage_file
    
    @classmethod
    def _load_usage(cls) -> dict:
        """Load usage data from file."""
        usage_file = cls.get_usage_file()
        if not usage_file.exists():
            return {
                "monthly_calls": 0,
                "last_reset": datetime.now().isoformat(),
                "current_month": datetime.now().strftime("%Y-%m"),
            }
        
        try:
            with open(usage_file, 'r') as f:
                data = json.load(f)
            
            # Check if we need to reset for new month
            current_month = datetime.now().strftime("%Y-%m")
            if data.get("current_month") != current_month:
                # New month - reset counter
                data = {
                    "monthly_calls": 0,
                    "last_reset": datetime.now().isoformat(),
                    "current_month": current_month,
                }
                cls._save_usage(data)
            
            return data
        except Exception as e:
            logger.error(f"Failed to load usage data: {e}")
            return {
                "monthly_calls": 0,
                "last_reset": datetime.now().isoformat(),
                "current_month": datetime.now().strftime("%Y-%m"),
            }
    
    @classmethod
    def _save_usage(cls, data: dict):
        """Save usage data to file."""
        usage_file = cls.get_usage_file()
        try:
            with open(usage_file, 'w') as f:
                json.dump(data, f, indent=2)
        except Exception as e:
            logger.error(f"Failed to save usage data: {e}")
    
    @classmethod
    def get_current_usage(cls) -> dict:
        """Get current usage statistics."""
        data = cls._load_usage()
        return {
            "monthly_calls": data.get("monthly_calls", 0),
            "limit": cls.MONTHLY_LIMIT,
            "remaining": max(0, cls.MONTHLY_LIMIT - data.get("monthly_calls", 0)),
            "percentage": (data.get("monthly_calls", 0) / cls.MONTHLY_LIMIT) * 100,
            "current_month": data.get("current_month", datetime.now().strftime("%Y-%m")),
        }
    
    @classmethod
    def can_make_call(cls) -> Tuple[bool, Optional[str]]:
        """
        Check if we can make an API call.
        
        Returns:
            (can_make_call: bool, warning_message: Optional[str])
        """
        usage = cls.get_current_usage()
        
        # Hard limit reached - stop making calls
        if usage["monthly_calls"] >= cls.MONTHLY_LIMIT:
            return False, f"Monthly API limit reached ({usage['monthly_calls']}/{cls.MONTHLY_LIMIT}). Please wait until next month or increase quota in Google Cloud Console."
        
        # Warning threshold - still allow but warn
        if usage["monthly_calls"] >= cls.WARNING_THRESHOLD:
            remaining = usage["remaining"]
            warning = f"Approaching API limit: {usage['monthly_calls']}/{cls.MONTHLY_LIMIT} calls used ({remaining} remaining). Consider reducing usage."
            return True, warning
        
        return True, None
    
    @classmethod
    def record_call(cls, call_type: str = "maps"):
        """
        Record an API call.
        
        Args:
            call_type: Type of API call ("maps", "streetview", etc.)
        """
        data = cls._load_usage()
        data["monthly_calls"] = data.get("monthly_calls", 0) + 1
        
        # Store call history (last 100 calls for debugging)
        if "call_history" not in data:
            data["call_history"] = []
        data["call_history"].append({
            "timestamp": datetime.now().isoformat(),
            "type": call_type,
        })
        # Keep only last 100 calls
        if len(data["call_history"]) > 100:
            data["call_history"] = data["call_history"][-100:]
        
        cls._save_usage(data)
        
        # Log warning if approaching limit
        can_call, warning = cls.can_make_call()
        if warning:
            logger.warning(f"Google Maps API Usage: {warning}")
