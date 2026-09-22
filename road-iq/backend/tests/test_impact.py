import pytest
from app.services.impact import ImpactService


def test_impact_pothole_count_6_triggers_safety_risk_high():
    """Test that pothole_count >= 6 triggers safety_risk = 'high'."""
    impact = ImpactService.compute_impact(
        severity="medium",
        score=60,
        pothole_count=6,
        crack_count=0,
        lane_fade_count=0,
        patch_count=0,
        damage_ratio=0.02,
    )
    
    assert impact["safety_risk"] == "high"
    assert any("pothole" in note["title"].lower() or "pothole" in note["reason"].lower() 
               for note in impact["notes"])


def test_impact_severity_high_triggers_safety_risk_high():
    """Test that severity == 'high' triggers safety_risk = 'high'."""
    impact = ImpactService.compute_impact(
        severity="high",
        score=30,
        pothole_count=3,
        crack_count=0,
        lane_fade_count=0,
        patch_count=0,
        damage_ratio=0.02,
    )
    
    assert impact["safety_risk"] == "high"
    assert any("overall road condition" in note["reason"].lower() 
               for note in impact["notes"])


def test_impact_damage_ratio_0_06_triggers_traffic_disruption_high():
    """Test that damage_ratio >= 0.06 triggers traffic_disruption = 'high'."""
    impact = ImpactService.compute_impact(
        severity="medium",
        score=50,
        pothole_count=2,
        crack_count=0,
        lane_fade_count=0,
        patch_count=0,
        damage_ratio=0.06,
    )
    
    assert impact["traffic_disruption"] == "high"
    assert impact["lane_closure_risk"] in ["medium", "high"]
    assert any("damage density" in note["reason"].lower() 
               for note in impact["notes"])


def test_impact_pothole_count_8_triggers_traffic_disruption_high():
    """Test that pothole_count >= 8 triggers traffic_disruption = 'high'."""
    impact = ImpactService.compute_impact(
        severity="medium",
        score=50,
        pothole_count=8,
        crack_count=0,
        lane_fade_count=0,
        patch_count=0,
        damage_ratio=0.02,
    )
    
    assert impact["traffic_disruption"] == "high"
    assert impact["lane_closure_risk"] in ["medium", "high"]
    assert any("8 potholes" in note["reason"] or "Extensive pothole damage" in note["title"]
               for note in impact["notes"])


def test_impact_crack_count_12_triggers_traffic_disruption_medium():
    """Test that crack_count >= 12 triggers traffic_disruption = 'medium'."""
    impact = ImpactService.compute_impact(
        severity="low",
        score=80,
        pothole_count=0,
        crack_count=12,
        lane_fade_count=0,
        patch_count=0,
        damage_ratio=0.01,
    )
    
    assert impact["traffic_disruption"] in ["medium", "high"]
    assert any("crack" in note["title"].lower() or "crack" in note["reason"].lower()
               for note in impact["notes"])


def test_impact_lane_fade_count_2_adds_visibility_note():
    """Test that lane_fade_count >= 2 adds visibility note and bumps safety_risk."""
    impact = ImpactService.compute_impact(
        severity="low",
        score=85,
        pothole_count=0,
        crack_count=0,
        lane_fade_count=2,
        patch_count=0,
        damage_ratio=0.01,
    )
    
    assert impact["safety_risk"] in ["medium", "high"]
    assert any("visibility" in note["title"].lower() or "visibility" in note["reason"].lower()
               for note in impact["notes"])
    assert any("faded lane" in note["reason"].lower() or "lane marking" in note["reason"].lower()
               for note in impact["notes"])


def test_impact_pothole_count_10_triggers_lane_closure_risk_high():
    """Test that pothole_count >= 10 triggers lane_closure_risk = 'high'."""
    impact = ImpactService.compute_impact(
        severity="high",
        score=30,
        pothole_count=10,
        crack_count=0,
        lane_fade_count=0,
        patch_count=0,
        damage_ratio=0.05,
    )
    
    assert impact["lane_closure_risk"] == "high"
    assert any("lane closure" in note["title"].lower()
               for note in impact["notes"])


def test_impact_score_less_than_40_triggers_lane_closure_risk_high():
    """Test that score < 40 triggers lane_closure_risk = 'high'."""
    impact = ImpactService.compute_impact(
        severity="high",
        score=35,
        pothole_count=5,
        crack_count=0,
        lane_fade_count=0,
        patch_count=0,
        damage_ratio=0.04,
    )
    
    assert impact["lane_closure_risk"] == "high"
    assert any("lane closure" in note["title"].lower() and "35" in note["reason"]
               for note in impact["notes"])


def test_impact_low_severity_defaults():
    """Test that low severity with low counts results in low risks."""
    impact = ImpactService.compute_impact(
        severity="low",
        score=90,
        pothole_count=0,
        crack_count=1,
        lane_fade_count=0,
        patch_count=0,
        damage_ratio=0.001,
    )
    
    assert impact["traffic_disruption"] == "low"
    assert impact["lane_closure_risk"] == "low"
    assert impact["safety_risk"] == "low"


def test_impact_combined_rules():
    """Test multiple rules triggering simultaneously."""
    impact = ImpactService.compute_impact(
        severity="high",
        score=25,
        pothole_count=10,
        crack_count=15,
        lane_fade_count=3,
        patch_count=2,
        damage_ratio=0.08,
    )
    
    assert impact["safety_risk"] == "high"
    assert impact["traffic_disruption"] == "high"
    assert impact["lane_closure_risk"] == "high"
    assert len(impact["notes"]) > 0
