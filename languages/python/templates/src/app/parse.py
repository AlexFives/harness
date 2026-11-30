"""Example module: a pure function with an explicit error."""

from dataclasses import dataclass

from returns.result import Failure, Result, Success


@dataclass(frozen=True, slots=True)
class NotAnInteger:
    """Value is not a positive decimal integer."""

    raw: str


def parse_positive(raw: str) -> Result[int, NotAnInteger]:
    """Parse a positive decimal integer.

    Args:
        raw: Text from an untrusted source.

    Returns:
        Success with the parsed value, or Failure when ``raw`` is not a
        positive decimal integer.
    """
    if not raw.isascii() or not raw.isdigit():
        return Failure(NotAnInteger(raw))
    value = int(raw)
    if value == 0:
        return Failure(NotAnInteger(raw))
    return Success(value)
