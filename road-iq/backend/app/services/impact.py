from typing import Dict, List
from pydantic import BaseModel


class ImpactNote(BaseModel):
    title: str
    reason: str


class ImpactResult(BaseModel):
    traffic_disruption: str  # "low" | "medium" | "high"
    lane_closure_risk: str  # "low" | "medium" | "high"
    safety_risk: str  # "low" | "medium" | "high"
    notes: List[ImpactNote]


class ImpactService:
    """Service for computing impact and downsides analysis."""

    @staticmethod
    def compute_impact(
        severity: str,
        score: int,
        pothole_count: int,
        crack_count: int,
        lane_fade_count: int,
        patch_count: int,
        damage_ratio: float,
    ) -> Dict:
        """
        Compute impact analysis based on road condition metrics.
        
        Returns:
            Dict with traffic_disruption, lane_closure_risk, safety_risk, and notes
        """
        # Initialize with defaults
        traffic_disruption = "low"
        lane_closure_risk = "low"
        safety_risk = "low"
        notes: List[Dict[str, str]] = []

        # Rule 1: Safety risk - severity high OR pothole_count >= 6
        if severity == "high" or pothole_count >= 6:
            safety_risk = "high"
            if pothole_count >= 6:
                notes.append({
                    "title": "High safety risk from potholes",
                    "reason": f"Detected {pothole_count} potholes, which pose significant safety hazards to vehicles and pedestrians."
                })
            elif severity == "high":
                notes.append({
                    "title": "High safety risk from overall road condition",
                    "reason": f"Road health score of {score}/100 indicates critical condition requiring immediate attention."
                })

        # Rule 2: Traffic disruption - pothole_count >= 8 OR damage_ratio >= 0.06
        if pothole_count >= 8 or damage_ratio >= 0.06:
            traffic_disruption = "high"
            lane_closure_risk = "medium"  # At least medium if traffic disruption is high
            if pothole_count >= 8:
                notes.append({
                    "title": "High traffic disruption risk",
                    "reason": f"Extensive pothole damage ({pothole_count} potholes) may require lane closures for safe repair."
                })
            elif damage_ratio >= 0.06:
                notes.append({
                    "title": "High traffic disruption from damage density",
                    "reason": f"Damage covers {damage_ratio:.1%} of road surface, indicating widespread deterioration requiring repair work."
                })

        # Rule 3: Traffic disruption - crack_count >= 12
        if crack_count >= 12:
            if traffic_disruption == "low":
                traffic_disruption = "medium"
            notes.append({
                "title": "Moderate traffic disruption from cracks",
                "reason": f"High crack density ({crack_count} cracks) suggests surface failure that may require sealing work."
            })

        # Rule 4: Lane fade visibility risk
        if lane_fade_count >= 2:
            if safety_risk != "high":
                safety_risk = "medium"
            notes.append({
                "title": "Reduced visibility from faded lane markings",
                "reason": f"Faded lane markings ({lane_fade_count} instances) reduce visibility at night or in rain, increasing accident risk."
            })

        # Lane closure risk logic
        # Priority: pothole_count >= 10 or score < 40 => high
        # Then: traffic_disruption high => at least medium
        # Then: severity high => medium, severity medium => low
        if pothole_count >= 10 or score < 40:
            lane_closure_risk = "high"
            if pothole_count >= 10:
                notes.append({
                    "title": "High lane closure risk",
                    "reason": f"Extensive pothole damage ({pothole_count} potholes) likely requires lane closure for comprehensive repair."
                })
            elif score < 40:
                notes.append({
                    "title": "High lane closure risk from critical condition",
                    "reason": f"Road health score of {score}/100 indicates severe degradation that may require full lane closure for resurfacing."
                })
        elif traffic_disruption == "high":
            # Already set to medium above when traffic_disruption was set to high
            # This ensures it's at least medium if not already set
            if lane_closure_risk == "low":
                lane_closure_risk = "medium"
        elif severity == "high":
            lane_closure_risk = "medium"
        elif severity == "medium":
            lane_closure_risk = "low"  # Keep as low for medium severity

        # Convert notes to ImpactNote objects
        impact_notes = [ImpactNote(**note) for note in notes]

        return {
            "traffic_disruption": traffic_disruption,
            "lane_closure_risk": lane_closure_risk,
            "safety_risk": safety_risk,
            "notes": [{"title": note.title, "reason": note.reason} for note in impact_notes],
        }
