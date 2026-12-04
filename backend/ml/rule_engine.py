import re

from config.operating_rules import OPERATING_RULES
from config.keywords import (
    SPAM_KEYWORDS,
    SUSPICIOUS_KEYWORDS,
    GENUINE_KEYWORDS,
)


def find_keywords(text, keywords):
    """Return the keywords that appear in text as whole words/phrases.

    Case-insensitive, and also accepts a plural "s"/"es" ending,
    so "cockroach" matches "cockroaches" but "rat" does not match "rate".
    """

    text_lower = text.lower()

    return [
        kw for kw in keywords
        if re.search(r"\b" + re.escape(kw) + r"(?:s|es)?\b", text_lower)
    ]


def keyword_result(prediction, matched):

    return {
        "prediction": prediction,
        "confidence": min(99, 85 + 5 * len(matched)),
        "reason": f"Keyword rule: matched {', '.join(matched[:5])}"
    }


def evaluate_keywords(complaint):
    """Spam and Suspicious keywords decide the label on their own."""

    spam = find_keywords(complaint, SPAM_KEYWORDS)
    if spam:
        return keyword_result("Spam", spam)

    suspicious = find_keywords(complaint, SUSPICIOUS_KEYWORDS)
    if suspicious:
        return keyword_result("Suspicious", suspicious)

    return None


def evaluate_genuine_keywords(complaint):
    """Genuine keywords are only used when the ML model is unsure."""

    genuine = find_keywords(complaint, GENUINE_KEYWORDS)
    if genuine:
        return {
            "prediction": "Genuine",
            "confidence": 80,
            "reason": f"Keyword rule (low ML confidence): matched {', '.join(genuine[:5])}"
        }

    return None


def extract_hour(text):

    match = re.search(
        r'(\d{1,2})(?::\d{2})?\s*(AM|PM|am|pm)',
        text
    )

    if not match:
        return None

    hour = int(match.group(1))
    meridian = match.group(2).upper()

    if meridian == "PM" and hour != 12:
        hour += 12

    if meridian == "AM" and hour == 12:
        hour = 0

    return hour


def detect_department(text):

    text_lower = text.lower()

    for department in OPERATING_RULES.keys():

        if department.lower() in text_lower:
            return department

    return None


def evaluate_rules(complaint):

    department = detect_department(complaint)

    if not department:
        return None

    hour = extract_hour(complaint)

    if hour is None:
        return None

    rules = OPERATING_RULES[department]

    open_hour, close_hour = rules["working_hours"]

    if close_hour == 24:
        return None

    if open_hour <= hour < close_hour:

        if "closed" in complaint.lower():

            return {
                "prediction": "Suspicious",
                "confidence": 100,
                "reason": f"{department} should be open at this time"
            }

    else:

        if "closed" in complaint.lower():

            return {
                "prediction": "Spam",
                "confidence": 100,
                "reason": f"{department} is normally closed at this time"
            }

    return None