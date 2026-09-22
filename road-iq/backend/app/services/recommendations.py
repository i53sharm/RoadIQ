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

        # Any pothole warrants a patching recommendation
        if pothole_count >= 1:
            recommendations.append(
                RecommendationSchema(
                    title="Patch detected potholes",
                    reason=(
                        f"Detected {pothole_count} pothole"
                        f"{'' if pothole_count == 1 else 's'}. "
                        "Patching soon helps prevent further surface failure and safety risk."
                    ),
                )
            )

        # Any crack warrants sealing guidance
        if crack_count >= 1:
            recommendations.append(
                RecommendationSchema(
                    title="Seal cracks to prevent water ingress",
                    reason=(
                        f"Detected {crack_count} crack"
                        f"{'' if crack_count == 1 else 's'}. "
                        "Sealing slows water infiltration and further deterioration."
                    ),
                )
            )

        # Heavy damage: resurfacing evaluation
        if pothole_count >= 8 or score < 50:
            recommendations.append(
                RecommendationSchema(
                    title="Consider resurfacing evaluation",
                    reason=(
                        f"High damage (score {score}, {pothole_count} potholes) "
                        "suggests significant degradation. Professional resurfacing review may be warranted."
                    ),
                )
            )

        if lane_fade_count >= 2:
            recommendations.append(
                RecommendationSchema(
                    title="Repaint lane markings",
                    reason=(
                        f"Lane fading detected ({lane_fade_count} instances). "
                        "Visibility may be reduced at night or in rain."
                    ),
                )
            )

        if patch_count >= 3 and pothole_count > 0:
            recommendations.append(
                RecommendationSchema(
                    title="Evaluate underlying degradation",
                    reason=(
                        f"Multiple patches ({patch_count}) plus potholes suggest deeper structural issues. "
                        "Consider milling and resurfacing evaluation."
                    ),
                )
            )

        # Medium wear with no more specific rules above
        if score < 80 and score >= 50 and len(recommendations) == 0:
            recommendations.append(
                RecommendationSchema(
                    title="Schedule routine maintenance",
                    reason=(
                        f"Road health score of {score} indicates moderate wear. "
                        "Proactive maintenance can prevent further deterioration."
                    ),
                )
            )

        if score < 30:
            recommendations.append(
                RecommendationSchema(
                    title="Immediate inspection required",
                    reason=(
                        f"Critical road condition (score: {score}). "
                        "Immediate professional inspection and repair recommended."
                    ),
                )
            )

        return recommendations
