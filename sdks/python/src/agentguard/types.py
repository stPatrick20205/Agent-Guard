from dataclasses import dataclass
from typing import Literal, Optional

Decision = Literal["allow", "block", "review"]
RiskLevel = Literal["low", "medium", "high", "critical"]


@dataclass
class CheckResult:
    decision: Decision
    risk_level: RiskLevel
    reason: str
    log_id: Optional[int]
    prompt_injection_detected: bool
