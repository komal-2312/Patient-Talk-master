"""
keywords.py

Keyword lists used by the rule engine (rule_engine.py -> evaluate_keywords).

How they are used (see analyze_complaint.py):
- SPAM_KEYWORDS        -> always label the complaint "Spam"
- SUSPICIOUS_KEYWORDS  -> always label the complaint "Suspicious"
                          (serious allegations must be reviewed by a human)
- GENUINE_KEYWORDS     -> label "Genuine" only when the ML model is unsure
                          (so a normal word like "washroom" can never hide
                          a serious complaint)

Matching is case-insensitive, on whole words/phrases, and also accepts a
plural "s"/"es" ending (e.g. "cockroach" also matches "cockroaches").
To add a keyword, just append it to the right list.
"""

# Impossible / nonsense events, test submissions and advertisements
SPAM_KEYWORDS = [
    # impossible or fictional events
    "flying", "flew", "teleport", "teleported", "alien", "ghost",
    "zombie", "dinosaur", "magic", "invisible", "time travel",
    "superpower", "talking animal",

    # test / junk submissions
    "this is a test", "test complaint", "just testing", "testing 123",
    "asdf", "qwerty", "lorem ipsum", "blah blah", "hello world",
    "dummy text", "sample complaint",

    # advertisements / off-topic
    "buy now", "click here", "free offer", "lottery", "win money",
    "earn money", "discount code", "promo code", "subscribe",
    "bitcoin", "crypto", "work from home",
]

# Serious allegations that may be true but need verification
SUSPICIOUS_KEYWORDS = [
    # money / billing fraud
    "bribe", "bribery", "asked for money", "demanded money", "extra money",
    "cash only", "charged twice", "double charged", "overcharged",
    "overcharging", "fake bill", "hidden charge", "fraud", "scam", "cheated",

    # staff behaviour
    "rude", "misbehaved", "misbehaviour", "misbehavior", "shouted",
    "abused", "abusive", "harassed", "harassment", "threatened",
    "slapped", "hit me", "drunk", "intoxicated", "sleeping on duty",
    "discriminated", "discrimination",

    # negligence / medical errors
    "negligence", "negligent", "ignored", "never attended",
    "no one attended", "left unattended", "refused treatment",
    "denied treatment", "wrong medicine", "wrong medication",
    "wrong injection", "wrong blood", "wrong report", "wrong diagnosis",
    "wrong treatment", "expired medicine", "patient died", "death",

    # theft / privacy
    "stolen", "theft", "missing belongings", "privacy", "leaked",
]

# Normal, everyday facility and service problems
GENUINE_KEYWORDS = [
    # cleanliness
    "dirty", "unclean", "unhygienic", "smell", "smelly", "stink",
    "stinking", "foul", "garbage", "trash", "dust", "dusty", "cockroach",
    "rat", "mosquito", "stain", "stained", "bedsheet", "washroom",
    "toilet", "bathroom", "cleaning", "not cleaned",

    # facilities / equipment
    "leak", "leaking", "no water", "drinking water", "ac not working",
    "fan not working", "light not working", "lift not working",
    "elevator", "wheelchair", "stretcher", "broken", "seating",

    # waiting / service
    "crowded", "noisy", "noise", "long queue", "queue", "waiting",
    "waited", "delay", "delayed", "late", "out of stock", "unavailable",
    "cold food", "food quality", "signboard",
    # NOTE: "parking" is deliberately not here - the training data uses
    # "...in the parking area" as a typical Spam (wrong place) pattern.
]
