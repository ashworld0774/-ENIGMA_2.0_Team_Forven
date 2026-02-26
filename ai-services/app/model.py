"""
Lung Impact Score Prediction Model
Uses Linear Regression with engineered features

Input features:
- Last 7 days PM2.5 values (mean, trend, max)
- Outdoor hours (mean)
- Previous Lung Impact Scores (mean, trend, last)

Output:
- Tomorrow's predicted Lung Impact Score
"""
import numpy as np
import joblib
import os
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline


MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'models', 'lung_predictor.pkl')


class LungScorePredictor:
    """
    Prediction model for tomorrow's Lung Impact Score.
    Uses feature engineering from time series data + Linear Regression.
    """

    def __init__(self):
        self.model = None
        self.is_trained = False
        self._try_load_model()

    def _try_load_model(self):
        """Try to load a pre-trained model from disk"""
        try:
            if os.path.exists(MODEL_PATH):
                self.model = joblib.load(MODEL_PATH)
                self.is_trained = True
                print("✅ Pre-trained model loaded successfully")
            else:
                print("ℹ️  No pre-trained model found, will train on first request")
                self._train_default_model()
        except Exception as e:
            print(f"⚠️ Error loading model: {e}")
            self._train_default_model()

    def _train_default_model(self):
        """Train a default model with synthetic data"""
        print("🔧 Training default model with synthetic data...")

        # Generate synthetic training data
        np.random.seed(42)
        n_samples = 500

        X_train = []
        y_train = []

        for _ in range(n_samples):
            # Generate realistic PM2.5 sequences
            base_pm25 = np.random.uniform(10, 200)
            pm25_history = base_pm25 + np.random.normal(0, 15, 7)
            pm25_history = np.clip(pm25_history, 0, 500)

            # Generate outdoor hours
            outdoor_hours = np.random.uniform(0.5, 8, 7)

            # Generate score history correlated with PM2.5 and outdoor hours
            vulnerability = np.random.uniform(4, 8)
            scores = (pm25_history * outdoor_hours * vulnerability) / 50
            scores = np.clip(scores, 0, 100)

            # Extract features
            features = self._extract_features(
                pm25_history.tolist(),
                outdoor_hours.tolist(),
                scores.tolist()
            )
            X_train.append(features)

            # Target: next day's score (with some noise)
            next_pm25 = pm25_history[-1] + np.random.normal(0, 10)
            next_outdoor = outdoor_hours[-1] + np.random.normal(0, 0.5)
            next_score = (next_pm25 * max(0.5, next_outdoor) * vulnerability) / 50
            next_score = np.clip(next_score, 0, 100)
            y_train.append(next_score)

        X_train = np.array(X_train)
        y_train = np.array(y_train)

        # Train pipeline with scaling + Ridge regression
        self.model = Pipeline([
            ('scaler', StandardScaler()),
            ('regressor', Ridge(alpha=1.0))
        ])

        self.model.fit(X_train, y_train)
        self.is_trained = True

        # Save model
        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
        joblib.dump(self.model, MODEL_PATH)
        print("✅ Default model trained and saved")

    def _extract_features(self, pm25_history, outdoor_hours, score_history):
        """
        Extract meaningful features from raw time series data

        Features:
        1. PM2.5 mean (last 7 days)
        2. PM2.5 trend (slope)
        3. PM2.5 max
        4. PM2.5 last value
        5. PM2.5 std deviation
        6. Outdoor hours mean
        7. Outdoor hours last value
        8. Score mean
        9. Score trend (slope)
        10. Score last value
        11. Score max
        12. PM2.5 × outdoor hours interaction (mean)
        """
        pm25 = np.array(pm25_history[-7:])
        hours = np.array(outdoor_hours[-7:])
        scores = np.array(score_history[-7:])

        # Pad if less than 7 values
        while len(pm25) < 7:
            pm25 = np.concatenate([[pm25[0]], pm25])
        while len(hours) < 7:
            hours = np.concatenate([[hours[0]], hours])
        while len(scores) < 7:
            scores = np.concatenate([[scores[0]], scores])

        # Calculate trends (simple linear slope)
        x = np.arange(len(pm25))
        pm25_trend = np.polyfit(x, pm25, 1)[0] if len(pm25) > 1 else 0
        score_trend = np.polyfit(x, scores, 1)[0] if len(scores) > 1 else 0

        features = [
            np.mean(pm25),          # 1. PM2.5 mean
            pm25_trend,             # 2. PM2.5 trend
            np.max(pm25),           # 3. PM2.5 max
            pm25[-1],               # 4. PM2.5 last
            np.std(pm25),           # 5. PM2.5 std
            np.mean(hours),         # 6. Outdoor hours mean
            hours[-1],              # 7. Outdoor hours last
            np.mean(scores),        # 8. Score mean
            score_trend,            # 9. Score trend
            scores[-1],             # 10. Score last
            np.max(scores),         # 11. Score max
            np.mean(pm25 * hours),  # 12. Interaction
        ]

        return features

    def predict(self, pm25_history, outdoor_hours, score_history):
        """
        Predict tomorrow's Lung Impact Score

        Returns dict with prediction details
        """
        if not self.is_trained:
            self._train_default_model()

        # Extract features
        features = self._extract_features(pm25_history, outdoor_hours, score_history)
        features_array = np.array([features])

        # Predict
        predicted_score = self.model.predict(features_array)[0]
        predicted_score = float(np.clip(predicted_score, 0, 100))

        # Determine risk level
        if predicted_score <= 30:
            risk_level = "Low"
        elif predicted_score <= 60:
            risk_level = "Moderate"
        else:
            risk_level = "High"

        # Calculate confidence (based on data consistency)
        scores = np.array(score_history[-7:])
        std_dev = np.std(scores) if len(scores) > 1 else 30
        confidence = float(np.clip(1 - (std_dev / 50), 0.3, 0.95))

        # Determine trend
        if len(score_history) >= 3:
            recent_avg = np.mean(score_history[-3:])
            earlier_avg = np.mean(score_history[:-3]) if len(score_history) > 3 else recent_avg
            diff = recent_avg - earlier_avg
            if diff > 5:
                trend = "worsening"
            elif diff < -5:
                trend = "improving"
            else:
                trend = "stable"
        else:
            trend = "insufficient_data"

        # Predicted PM2.5 (simple extrapolation)
        pm25_arr = np.array(pm25_history[-7:])
        if len(pm25_arr) > 1:
            pm25_trend = np.polyfit(np.arange(len(pm25_arr)), pm25_arr, 1)
            predicted_pm25 = float(np.clip(np.polyval(pm25_trend, len(pm25_arr)), 0, 500))
        else:
            predicted_pm25 = float(pm25_arr[-1])

        return {
            "predicted_score": round(predicted_score, 1),
            "risk_level": risk_level,
            "confidence": round(confidence, 2),
            "predicted_pm25": round(predicted_pm25, 1),
            "method": "ridge_regression",
            "trend": trend,
        }


# Singleton instance
predictor = LungScorePredictor()