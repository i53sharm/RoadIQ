from typing import List, Dict
from app.services.inference import Detection


class ScoringService:
    """Service for computing road health scores."""

    # Maximum score we will ever return (keeps the system a bit conservative)
    # This makes a "perfect" road effectively score ~98 instead of 100,
    # so we don't over-promise when the model might miss very small defects.
    MAX_SCORE = 98.0

    # Damage area weights (only pothole and crack were trained)
    DAMAGE_WEIGHTS = {
        "pothole": 1.0,
        "crack": 0.6,
    }

    @staticmethod
    def compute_score(
        detections: List[Detection],
        image_width: float,
        image_height: float,
    ) -> Dict:
        """
        Compute road health score and severity.
        
        Returns:
            Dict with score, severity, counts, and damage_ratio
        """
        # Count detections by type (only pothole and crack were trained)
        counts = {
            "pothole": 0,
            "crack": 0,
        }

        # Compute damage area
        total_damage_area = 0.0
        image_area = image_width * image_height

        for det in detections:
            if det.label in counts:
                counts[det.label] += 1
                
                # Compute box area
                box_area = (det.x2 - det.x1) * (det.y2 - det.y1)
                weight = ScoringService.DAMAGE_WEIGHTS.get(det.label, 0.5)
                total_damage_area += box_area * weight

        # Compute damage ratio
        damage_ratio = total_damage_area / image_area if image_area > 0 else 0.0

        # Compute score (start from a perfect theoretical score, subtract penalties)
        score = 100.0

        # Penalties based on counts (only pothole and crack)
        # Make potholes significantly more expensive
        score -= min(60, counts["pothole"] * 12)  # up to -60 for potholes
        score -= min(30, counts["crack"] * 4)     # up to -30 for cracks

        # Penalty based on damage ratio (area of damage)
        # Slightly stronger than before to reflect "how bad" the scene looks.
        score -= min(40, damage_ratio * 400)

        # Presence-based caps: if there is visible damage, never treat it as "near perfect"
        if counts["pothole"] > 0 or counts["crack"] > 0:
            # Any visible damage: cap at 90
            score = min(score, 90)

        # Heavier caps for obviously damaged roads
        if counts["pothole"] >= 3 or damage_ratio > 0.03:
            # Clearly damaged: cap at 75
            score = min(score, 75)

        if counts["pothole"] >= 5 or damage_ratio > 0.06:
            # Very damaged: cap at 60
            score = min(score, 60)

        # Make scoring slightly conservative overall:
        # even if penalties are tiny, don't return a "hard" 100.
        score = min(score, ScoringService.MAX_SCORE)

        # Clamp to 0-100
        score = max(0, min(100, round(score)))

        # Determine severity (more strict: only 90+ is "low")
        if score >= 90:
            severity = "low"
        elif score >= 60:
            severity = "medium"
        else:
            severity = "high"

        return {
            "score": int(score),
            "severity": severity,
            "counts": counts,
            "damage_ratio": damage_ratio,
        }
