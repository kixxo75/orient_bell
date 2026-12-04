"""
VisionSense AI Analytics Microservice
Python Flask service providing AI-powered analytics endpoints:
- Person detection (YOLOv8 simulation)
- Visitor tracking (DeepSORT/ByteTrack simulation)
- Sentiment analysis with lighting normalization
- Staff vs customer classification
- AI insight generation
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import numpy as np
import random
import time
import json
from datetime import datetime

app = Flask(__name__)
CORS(app)

# ============================================================
# Service 1: Person Detection (YOLOv8 Simulation)
# ============================================================

ZONE_COORDS = {
    'Wall Tiles': {'x': 50, 'y': 50, 'w': 200, 'h': 150},
    'Floor Tiles': {'x': 300, 'y': 50, 'w': 200, 'h': 150},
    'Kitchen Tiles': {'x': 550, 'y': 50, 'w': 200, 'h': 150},
    'Living Room Tiles': {'x': 50, 'y': 250, 'w': 200, 'h': 150},
    'Bathroom Tiles': {'x': 300, 'y': 250, 'w': 200, 'h': 150},
    'Elevation Tiles': {'x': 550, 'y': 250, 'w': 200, 'h': 150},
}

STAFF_BADGE_COLORS = [(0, 0, 180), (0, 0, 200), (0, 0, 220)]  # Red-ish badge colors (BGR)

def simulate_yolo_detection(frame_id=None):
    """Simulate YOLOv8 person detection on a frame"""
    num_persons = random.randint(3, 12)
    detections = []
    
    for i in range(num_persons):
        zone = random.choice(list(ZONE_COORDS.keys()))
        zc = ZONE_COORDS[zone]
        
        # Bounding box within zone area
        x = zc['x'] + random.randint(10, zc['w'] - 60)
        y = zc['y'] + random.randint(10, zc['h'] - 80)
        w = random.randint(40, 60)
        h = random.randint(60, 90)
        confidence = round(random.uniform(0.72, 0.99), 2)
        
        # Staff badge color detection simulation
        is_staff = random.random() < 0.06
        badge_color_detected = is_staff
        
        detections.append({
            'person_id': i + 1,
            'bbox': {'x': x, 'y': y, 'width': w, 'height': h},
            'confidence': confidence,
            'zone': zone,
            'is_staff': is_staff,
            'badge_color_detected': badge_color_detected,
            'class': 'person',
            'model': 'YOLOv8n'
        })
    
    return {
        'frame_id': frame_id or int(time.time() * 1000),
        'timestamp': datetime.now().isoformat(),
        'num_detections': len(detections),
        'staff_count': sum(1 for d in detections if d['is_staff']),
        'customer_count': sum(1 for d in detections if not d['is_staff']),
        'detections': detections
    }


@app.route('/api/detect', methods=['POST'])
def detect_persons():
    """Run person detection on submitted frame"""
    frame_id = request.json.get('frame_id') if request.json else None
    result = simulate_yolo_detection(frame_id)
    return jsonify(result)


# ============================================================
# Service 2: Visitor Tracking (DeepSORT Simulation)
# ============================================================

visitor_tracks = {}
track_counter = 0

def simulate_tracking(detections):
    """Simulate DeepSORT/ByteTrack multi-object tracking"""
    global track_counter
    tracks = []
    
    for det in detections:
        # Assign or update track
        track_counter += 1
        track_id = f"VIS-{str(track_counter).zfill(4)}"
        
        track = {
            'track_id': track_id,
            'bbox': det['bbox'],
            'zone': det['zone'],
            'is_staff': det['is_staff'],
            'velocity': {
                'vx': round(random.uniform(-2, 2), 2),
                'vy': round(random.uniform(-2, 2), 2)
            },
            'age': random.randint(1, 300),  # frames tracked
            'hits': random.randint(1, 100),
            'time_since_update': 0,
            'state': 'confirmed'
        }
        tracks.append(track)
    
    return {
        'timestamp': datetime.now().isoformat(),
        'active_tracks': len(tracks),
        'tracker': 'DeepSORT',
        'tracks': tracks
    }


@app.route('/api/track', methods=['POST'])
def track_visitors():
    """Track visitors across frames"""
    data = request.json or {}
    detections = data.get('detections', [])
    if not detections:
        det_result = simulate_yolo_detection()
        detections = det_result['detections']
    result = simulate_tracking(detections)
    return jsonify(result)


# ============================================================
# Service 3: Sentiment Analysis with Lighting Preprocessing
# ============================================================

EMOTIONS = ['interested', 'neutral', 'confused', 'dissatisfied']
EMOTION_WEIGHTS = [0.45, 0.30, 0.15, 0.10]

def preprocess_for_lighting(lighting_condition='good'):
    """
    Simulate image preprocessing pipeline for lighting robustness:
    1. Brightness normalization
    2. Contrast enhancement (CLAHE)
    3. Face alignment
    """
    preprocessing_steps = []
    
    if lighting_condition == 'low':
        preprocessing_steps.append({
            'step': 'brightness_normalization',
            'method': 'histogram_equalization',
            'adjustment': round(random.uniform(1.3, 1.8), 2)
        })
        preprocessing_steps.append({
            'step': 'contrast_enhancement',
            'method': 'CLAHE',
            'clip_limit': 3.0,
            'tile_grid_size': [8, 8]
        })
    elif lighting_condition == 'moderate':
        preprocessing_steps.append({
            'step': 'brightness_normalization',
            'method': 'gamma_correction',
            'gamma': round(random.uniform(1.1, 1.4), 2)
        })
        preprocessing_steps.append({
            'step': 'contrast_enhancement',
            'method': 'CLAHE',
            'clip_limit': 2.0,
            'tile_grid_size': [8, 8]
        })
    
    preprocessing_steps.append({
        'step': 'face_alignment',
        'method': 'dlib_68_landmarks',
        'status': 'applied'
    })
    
    return preprocessing_steps


def simulate_sentiment_analysis(zone=None, lighting='good'):
    """Simulate DeepFace/FER emotion recognition"""
    preprocessing = preprocess_for_lighting(lighting)
    
    # Weighted random emotion selection
    r = random.random()
    cumulative = 0
    selected_emotion = EMOTIONS[-1]
    for em, w in zip(EMOTIONS, EMOTION_WEIGHTS):
        cumulative += w
        if r <= cumulative:
            selected_emotion = em
            break
    
    # Confidence varies by lighting condition
    base_confidence = random.uniform(65, 98)
    if lighting == 'low':
        base_confidence *= 0.85
    elif lighting == 'moderate':
        base_confidence *= 0.92
    
    # Full emotion distribution
    remaining = 100 - base_confidence
    other_emotions = [e for e in EMOTIONS if e != selected_emotion]
    random_splits = sorted([random.random() for _ in range(len(other_emotions) - 1)])
    splits = [random_splits[0]] + [random_splits[i] - random_splits[i-1] for i in range(1, len(random_splits))] + [1 - random_splits[-1]]
    
    emotion_distribution = {selected_emotion: round(base_confidence, 1)}
    for i, em in enumerate(other_emotions):
        emotion_distribution[em] = round(remaining * splits[i], 1)
    
    return {
        'timestamp': datetime.now().isoformat(),
        'zone': zone or random.choice(list(ZONE_COORDS.keys())),
        'primary_emotion': selected_emotion,
        'confidence': round(base_confidence, 1),
        'emotion_distribution': emotion_distribution,
        'lighting_condition': lighting,
        'preprocessing_applied': True,
        'preprocessing_pipeline': preprocessing,
        'model': 'DeepFace + FER',
        'face_detected': True
    }


@app.route('/api/sentiment', methods=['POST'])
def analyze_sentiment():
    """Analyze facial sentiment from frame"""
    data = request.json or {}
    zone = data.get('zone')
    lighting = data.get('lighting_condition', 'good')
    num_faces = data.get('num_faces', random.randint(1, 4))
    
    results = []
    for _ in range(num_faces):
        results.append(simulate_sentiment_analysis(zone, lighting))
    
    return jsonify({
        'timestamp': datetime.now().isoformat(),
        'faces_analyzed': len(results),
        'results': results
    })


# ============================================================
# Service 4: AI Insight Generator
# ============================================================

INSIGHT_TEMPLATES = [
    ('trend', '{zone} attracts {value}% more attention than average zones'),
    ('trend', 'Large format tiles preferred by {value}% of visitors in {zone}'),
    ('alert', '{zone} engagement dropped {value}% compared to yesterday'),
    ('recommendation', 'Consider repositioning displays in {zone} — dwell time is {value}s below average'),
    ('trend', 'Peak visiting hours for {zone}: 11 AM to 1 PM with {value}% of daily traffic'),
    ('anomaly', 'Unusual traffic spike detected in {zone} — {value}% above normal'),
    ('recommendation', '{zone} shows high confusion sentiment ({value}%) — review display signage'),
    ('trend', 'Customer satisfaction in {zone} improved by {value}% this week'),
    ('recommendation', 'Small tiles in {zone} are underperforming — consider adding larger format displays'),
    ('trend', '{zone} has the highest conversion potential with {value}s average dwell time'),
]


def generate_insights(num_insights=5):
    """Generate AI-powered business insights from analytics patterns"""
    zones = list(ZONE_COORDS.keys())
    insights = []
    
    used_templates = random.sample(INSIGHT_TEMPLATES, min(num_insights, len(INSIGHT_TEMPLATES)))
    
    for tpl_type, tpl_msg in used_templates:
        zone = random.choice(zones)
        value = random.randint(10, 65)
        
        insights.append({
            'type': tpl_type,
            'message': tpl_msg.format(zone=zone, value=value),
            'zone': zone,
            'severity': 'warning' if tpl_type == 'alert' else 'info',
            'metric_value': value,
            'timestamp': datetime.now().isoformat(),
            'generated_by': 'VisionSense AI Engine'
        })
    
    return insights


@app.route('/api/insights', methods=['GET'])
def get_insights():
    """Generate AI insights"""
    num = request.args.get('count', 5, type=int)
    insights = generate_insights(num)
    return jsonify({
        'timestamp': datetime.now().isoformat(),
        'count': len(insights),
        'insights': insights
    })


# ============================================================
# Service 5: Full Pipeline Endpoint
# ============================================================

@app.route('/api/pipeline', methods=['POST'])
def full_pipeline():
    """
    Execute full AI analytics pipeline:
    Video Frame → Person Detection → Visitor Tracking →
    Zone Mapping → Emotion Detection → Analytics Dataset
    """
    data = request.json or {}
    frame_id = data.get('frame_id', int(time.time() * 1000))
    
    # Step 1: Person Detection
    detection_result = simulate_yolo_detection(frame_id)
    
    # Step 2: Visitor Tracking
    tracking_result = simulate_tracking(detection_result['detections'])
    
    # Step 3: Zone Mapping (already included in detection)
    zone_mapping = {}
    for det in detection_result['detections']:
        zone = det['zone']
        if zone not in zone_mapping:
            zone_mapping[zone] = {'visitors': 0, 'staff': 0}
        if det['is_staff']:
            zone_mapping[zone]['staff'] += 1
        else:
            zone_mapping[zone]['visitors'] += 1
    
    # Step 4: Sentiment Analysis
    sentiment_results = []
    for det in detection_result['detections']:
        if not det['is_staff']:
            lighting = random.choice(['good', 'moderate', 'low'])
            sentiment = simulate_sentiment_analysis(det['zone'], lighting)
            sentiment_results.append(sentiment)
    
    # Step 5: Generate Insights
    insights = generate_insights(3)
    
    return jsonify({
        'pipeline': 'VisionSense AI Analytics Pipeline',
        'frame_id': frame_id,
        'timestamp': datetime.now().isoformat(),
        'stages': {
            'detection': {
                'model': 'YOLOv8n',
                'persons_detected': detection_result['num_detections'],
                'staff': detection_result['staff_count'],
                'customers': detection_result['customer_count']
            },
            'tracking': {
                'algorithm': 'DeepSORT',
                'active_tracks': tracking_result['active_tracks']
            },
            'zone_mapping': zone_mapping,
            'sentiment_analysis': {
                'faces_analyzed': len(sentiment_results),
                'results': sentiment_results[:5]  # limit response size
            },
            'insights': insights
        }
    })


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'service': 'VisionSense AI Microservice',
        'models': ['YOLOv8n', 'DeepSORT', 'DeepFace/FER'],
        'features': [
            'Person Detection',
            'Multi-Object Tracking',
            'Staff Badge Detection',
            'Lighting-Robust Sentiment Analysis',
            'AI Insight Generation'
        ],
        'timestamp': datetime.now().isoformat()
    })


if __name__ == '__main__':
    print("🤖 VisionSense AI Microservice starting...")
    print("   Models: YOLOv8n | DeepSORT | DeepFace/FER")
    print("   Features: Detection | Tracking | Sentiment | Insights")
    app.run(host='0.0.0.0', port=5001, debug=True)
