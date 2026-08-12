from __future__ import annotations


AUDIT_CATALOG: dict[str, dict[str, str]] = {
    "goldSilver": {
        "title": "Gold & Silver Rates",
        "description": "Validate gold and silver ledger rows against configured metal rate bands.",
    },
    "diamondPolki": {
        "title": "Diamond & Polki",
        "description": "Validate diamond, polki, and loose stone items against slab-based rate ranges.",
    },
    "gemstones": {
        "title": "Gemstones",
        "description": "Validate gemstone sales lines against gemstone slab configurations.",
    },
    "customerProducts": {
        "title": "Customer Products",
        "description": "Custom customer-specific product rate band validation.",
    },
    "special": {
        "title": "Special",
        "description": "Validate fixed-band special components such as wax, dori, and kundan.",
    },
}
