"""
Training script for the Lung Score Prediction Model
Can be run independently to retrain the model with new data

Usage: python -m app.train
"""
import numpy as np
import joblib
import os
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import cross_val_score

from app.model import LungScorePredictor


def generate_training_data(n_samples=1000):
    """Generate realistic synthetic training data"""
    np.random.seed(42)

    X_all = []
    y_all = []

    predictor = LungScorePredictor()

    for _ in range(n_samples):
        # Simulate different user profiles
        vulnerability = np.random.uniform(4, 9)

        # Generate a week of data
        base_pm25 = np.random.uniform(10, 250)
        pm25_week = np.clip(
            base_pm25 + np.cumsum(np.random.normal(0, 8, 7)),
            5, 500
        )

        outdoor_week = np.clip(
            np.random.uniform(1, 6) + np.random.normal(0, 0.5, 7),
            0.5, 12
        )

        scores_week = np.clip(
            (pm25_week * outdoor_week * vulnerability) / 50 +
            np.random.normal(0, 3, 7),
            0, 100
        )

        # Features
        features = predictor._extract_features(
            pm25_week.tolist(),
            outdoor_week.tolist(),
            scores_week.tolist()
        )

        # Target: next day score
        next_pm25 = pm25_week[-1] + np.random.normal(2, 8)
        next_outdoor = outdoor_week[-1] + np.random.normal(0, 0.3)
        next_score = np.clip(
            (next_pm25 * max(0.5, next_outdoor) * vulnerability) / 50 +
            np.random.normal(0, 2),
            0, 100
        )

        X_all.append(features)
        y_all.append(next_score)

    return np.array(X_all), np.array(y_all)


def train_and_evaluate():
    """Train model and evaluate with cross-validation"""
    print("📊 Generating training data...")
    X, y = generate_training_data(2000)

    print(f"   Training samples: {len(X)}")
    print(f"   Features per sample: {X.shape[1]}")
    print(f"   Target range: {y.min():.1f} - {y.max():.1f}")

    # Create pipeline
    model = Pipeline([
        ('scaler', StandardScaler()),
        ('regressor', Ridge(alpha=1.0))
    ])

    # Cross-validation
    print("\n🔄 Running 5-fold cross-validation...")
    scores = cross_val_score(model, X, y, cv=5, scoring='r2')
    print(f"   R² scores: {scores}")
    print(f"   Mean R²: {scores.mean():.4f} (+/- {scores.std():.4f})")

    rmse_scores = cross_val_score(model, X, y, cv=5, scoring='neg_root_mean_squared_error')
    print(f"   RMSE: {-rmse_scores.mean():.2f} (+/- {rmse_scores.std():.2f})")

    # Train final model on all data
    print("\n🏋️ Training final model...")
    model.fit(X, y)

    # Save model
    model_path = os.path.join(os.path.dirname(__file__), '..', 'models', 'lung_predictor.pkl')
    os.makedirs(os.path.dirname(model_path), exist_ok=True)
    joblib.dump(model, model_path)
    print(f"✅ Model saved to {model_path}")

    return model


if __name__ == '__main__':
    train_and_evaluate()