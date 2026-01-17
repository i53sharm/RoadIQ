from typing import List, Dict
from app.services.inference import Detection


class ScoringService:
    """Service for computing road health scores."""

    # Damage area weights
    DAMAGE_WEIGHTS = {
        "pothole": 1.0,
        "crack": 0.6,
        "patch": 0.3,
        "lane_fade": 0.4,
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
        # Count detections by type
        counts = {
            "pothole": 0,
            "crack": 0,
            "patch": 0,
            "lane_fade": 0,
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

        # Compute score (start from 100, subtract penalties)
        score = 100.0

        # Penalties based on counts
        score -= min(40, counts["pothole"] * 8)
        score -= min(25, counts["crack"] * 3)
        score -= min(15, counts["lane_fade"] * 5)
        score -= min(10, counts["patch"] * 2)

        # Penalty based on damage ratio
        score -= min(30, damage_ratio * 300)

        # Clamp to 0-100
        score = max(0, min(100, round(score)))

        # Determine severity
        if score >= 80:
            severity = "low"
        elif score >= 50:
            severity = "medium"
        else:
            severity = "high"

        return {
            "score": int(score),
            "severity": severity,
            "counts": counts,
            "damage_ratio": damage_ratio,
        }
