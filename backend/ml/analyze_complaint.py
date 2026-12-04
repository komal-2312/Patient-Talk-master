import sys
import joblib
import json
from rule_engine import (
    evaluate_rules,
    evaluate_keywords,
    evaluate_genuine_keywords,
)

# Below this ML confidence (%), genuine keywords may override the ML label
LOW_CONFIDENCE_THRESHOLD = 75


model = joblib.load(
    "complaint_classifier.pkl"
)


labels = {
    0: "Genuine",
    1: "Suspicious",
    2: "Spam"
}


def analyze(complaint):

    # 1. No text at all (e.g. photo-only complaint) -> a human must review it
    if not complaint.strip():

        return {
            "prediction": "Suspicious",
            "confidence": 50,
            "reason": "No text provided - needs manual review"
        }

    # 2. Operating-hours rule
    rule_result = evaluate_rules(complaint)

    if rule_result:

        return rule_result

    # 3. Spam / Suspicious keywords
    keyword_rule = evaluate_keywords(complaint)

    if keyword_rule:

        return keyword_rule

    # 4. ML model (TF-IDF + XGBoost)
    prediction = model.predict(
        [complaint]
    )[0]

    probabilities = model.predict_proba(
        [complaint]
    )[0]

    confidence = round(
        float(max(probabilities) * 100),
        2
    )

    # 5. ML is unsure -> use genuine keywords if any are present
    if confidence < LOW_CONFIDENCE_THRESHOLD:

        genuine_rule = evaluate_genuine_keywords(complaint)

        if genuine_rule:

            return genuine_rule

    return {

        "prediction":
        labels[prediction],

        "confidence":
        confidence,

        "reason":
        "ML Classification"

    }


if __name__ == "__main__":

    complaint = sys.argv[1]

    result = analyze(
        complaint
    )

    print(json.dumps(result))