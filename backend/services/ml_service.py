from pathlib import Path
from functools import lru_cache

import joblib
import pandas as pd

MODEL_PATH = (
    Path(__file__).resolve().parents[2]
    / "ml"
    / "ahui_classifier.pkl"
)


@lru_cache(maxsize=1)
def load_model():
    return joblib.load(MODEL_PATH)


def predict_reorder(
    department: str,
    order_number: int,
    product_id: int
):

    model = load_model()

    data = pd.DataFrame([{
        "department": department,
        "order_number": order_number,
        "product_id": product_id
    }])

    data = data[list(model.feature_names_in_)]

    prediction = model.predict(data)[0]

    probabilities = model.predict_proba(data)[0]

    class_index = list(model.classes_).index(1)

    probability = float(probabilities[class_index])

    return {
        "prediction": int(prediction),
        "reorder_probability": round(probability, 4),
        "percentage": round(probability * 100, 2),
        "model": "Logistic Regression",
        "label": (
            "Давтан худалдан авалт"
            if prediction == 1
            else "Анхны худалдан авалт"
        )
    }