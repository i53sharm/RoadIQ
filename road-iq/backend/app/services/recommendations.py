from typing import List, Dict
from app.schemas.analysis import RecommendationSchema


class RecommendationsService:
    """Service for generating rule-based recommendations."""

    @staticmethod
    def generate_recommendations(
        counts: Dict[str, int],
        score: int,
        damage_ratio: float,
    ) -> List[RecommendationSchema]:
        """
        Generate recommendations based on detection counts and score.
        
        Returns:
            List of RecommendationSchema objects
        """
        recommendations = []

        pothole_count = counts.get("pothole", 0)
        crack_count = counts.get("crack", 0)
        lane_fade_count = counts.get("lane_fade", 0)
        patch_count = counts.get("patch", 0)

        # Rule 1: Pothole patching priority
        if pothole_count >= 3:
            recommendations.append(
                RecommendationSchema(
                    title="Prioritize pothole patching",
                    reason=f"Detected {pothole_count} potholes with high confidence. Immediate patching recommended to prevent further deterioration and safety hazards."
                )
            )

        # Rule 2: Resurfacing evaluation
        if pothole_count >= 8 or score < 50:
            recommendations.append(
                RecommendationSchema(
                    title="Consider resurfacing evaluation",
                    reason=f"High pothole count ({pothole_count}) or low score ({score}) suggests significant road degradation. Professional evaluation for resurfacing may be warranted."
                )
            )

        # Rule 3: Crack sealing
        if crack_count >= 10:
            recommendations.append(
                RecommendationSchema(
                    title="Seal cracks (prevent water ingress)",
                    reason=f"Crack density ({crack_count} detected) suggests early-stage surface failure. Seal coating can prevent water infiltration and extend road life."
                )
                )

        # Rule 4: Lane marking repaint
        if lane_fade_count >= 2:
            recommendations.append(
                RecommendationSchema(
                    title="Repaint lane markings",
                    reason=f"Lane fading detected ({lane_fade_count} instances). Visibility may be reduced at night or in rain, affecting safety."
                )
            )

        # Rule 5: Underlying degradation
        if patch_count >= 3 and pothole_count > 0:
            recommendations.append(
                RecommendationSchema(
                    title="Evaluate underlying degradation",
                    reason=f"Multiple patches ({patch_count}) combined with potholes suggest underlying structural issues. Consider milling and resurfacing evaluation."
                )
            )

        # Rule 6: General maintenance for medium severity
        if score < 80 and score >= 50 and len(recommendations) == 0:
            recommendations.append(
                RecommendationSchema(
                    title="Schedule routine maintenance",
                    reason=f"Road health score of {score} indicates moderate wear. Proactive maintenance can prevent further deterioration."
                )
            )

        # Rule 7: Critical condition
        if score < 30:
            recommendations.append(
                RecommendationSchema(
                    title="Immediate inspection required",
                    reason=f"Critical road condition (score: {score}). Immediate professional inspection and repair recommended."
                )
            )

        return recommendations
