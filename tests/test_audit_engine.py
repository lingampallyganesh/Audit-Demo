from __future__ import annotations

import pandas as pd

from app.services.audit_engine import validate_ledger


class DummyRate:
    def __init__(self, allowed_min_value: float | None, allowed_max_value: float | None, open_ended_upper: bool = False):
        self.allowed_min_value = allowed_min_value
        self.allowed_max_value = allowed_max_value
        self.open_ended_upper = open_ended_upper


class DummySession:
    pass


def test_validate_ledger_flags_range_and_amount_issues(monkeypatch):
    dataframe = pd.DataFrame(
        [
            {
                "invoice_date": "2026-08-01",
                "voucher_no": "V001",
                "product": "Gold Ornaments 22K",
                "quantity": 2,
                "unit_rate": 20000,
                "gross_amount": 35000,
                "net_amount": 34000,
            }
        ]
    )

    monkeypatch.setattr(
        "app.services.audit_engine.get_rate_lookup",
        lambda session, audit_type: {"GOLD ORNAMENTS 22K": DummyRate(12325, 17250)},
    )

    result = validate_ledger(DummySession(), "goldSilver", dataframe)

    assert result.total_rows == 1
    assert result.flagged_rows == 1
    assert result.range_deviation_count == 1
    assert result.error_count == 2
    assert len(result.error_rows) == 1
    assert result.valid_rows == []
