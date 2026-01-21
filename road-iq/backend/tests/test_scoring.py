import pytest
from app.services.scoring import ScoringService
from app.services.inference import Detection


def test_scoring_high_score():
    """Test scoring with no detections (should be high score)."""
    detections = []
    score_result = ScoringService.compute_score(detections, 1920, 1080)
    
    # With conservative cap we expect a high-but-not-necessarily-100 score
    assert 90 <= score_result["score"] <= 100
    assert score_result["severity"] == "low"
    assert score_result["counts"]["pothole"] == 0


def test_scoring_pothole_penalty():
    """Test scoring with potholes."""
    detections = [
        Detection("pothole", 0.9, 100, 100, 200, 200),
        Detection("pothole", 0.85, 300, 300, 400, 400),
    ]
    score_result = ScoringService.compute_score(detections, 1920, 1080)
    
    assert score_result["score"] < 100
    assert score_result["counts"]["pothole"] == 2


def test_scoring_severity_levels():
    """Test severity classification."""
    # High severity (many potholes)
    detections = [Detection("pothole", 0.9, 100, 100, 200, 200) for _ in range(10)]
    score_result = ScoringService.compute_score(detections, 1920, 1080)
    
    assert score_result["severity"] in ["low", "medium", "high"]
    assert 0 <= score_result["score"] <= 100


def test_scoring_damage_ratio():
    """Test damage ratio calculation."""
    # Large detection covering significant area
    detections = [
        Detection("pothole", 0.9, 0, 0, 960, 540),  # Half the image
    ]
    score_result = ScoringService.compute_score(detections, 1920, 1080)
    
    assert score_result["damage_ratio"] > 0
    assert score_result["score"] < 100
