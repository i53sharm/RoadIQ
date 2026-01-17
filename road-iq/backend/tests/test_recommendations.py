import pytest
from app.services.recommendations import RecommendationsService


def test_recommendations_pothole_patching():
    """Test recommendation for pothole patching."""
    counts = {"pothole": 5, "crack": 0, "patch": 0, "lane_fade": 0}
    recommendations = RecommendationsService.generate_recommendations(counts, 60, 0.1)
    
    assert len(recommendations) > 0
    assert any("pothole" in rec.title.lower() or "patching" in rec.title.lower() for rec in recommendations)


def test_recommendations_crack_sealing():
    """Test recommendation for crack sealing."""
    counts = {"pothole": 0, "crack": 12, "patch": 0, "lane_fade": 0}
    recommendations = RecommendationsService.generate_recommendations(counts, 70, 0.05)
    
    assert any("crack" in rec.title.lower() or "seal" in rec.title.lower() for rec in recommendations)


def test_recommendations_lane_fade():
    """Test recommendation for lane fading."""
    counts = {"pothole": 0, "crack": 0, "patch": 0, "lane_fade": 3}
    recommendations = RecommendationsService.generate_recommendations(counts, 75, 0.02)
    
    assert any("lane" in rec.title.lower() or "marking" in rec.title.lower() for rec in recommendations)


def test_recommendations_low_score():
    """Test recommendations for low score."""
    counts = {"pothole": 0, "crack": 0, "patch": 0, "lane_fade": 0}
    recommendations = RecommendationsService.generate_recommendations(counts, 25, 0.3)
    
    assert len(recommendations) > 0
    assert any("inspection" in rec.title.lower() or "critical" in rec.title.lower() for rec in recommendations)
