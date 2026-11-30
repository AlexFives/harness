"""Tests for the example parser."""

from returns.result import Failure, Success

from app.parse import NotAnInteger, parse_positive


def test_parse_positive_returns_value() -> None:
    """Return the parsed value for a positive decimal integer.

    Entity: parse_positive
    Given: no preparation
    Input: raw = "42"
    Then: Success(42)
    Side effects: none
    """
    assert parse_positive("42") == Success(42)


def test_parse_positive_rejects_zero() -> None:
    """Reject zero because only positive integers are accepted.

    Entity: parse_positive
    Given: no preparation
    Input: raw = "0"
    Then: Failure(NotAnInteger("0"))
    Side effects: none
    """
    result = parse_positive("0")
    assert isinstance(result, Failure)
    assert result.failure() == NotAnInteger("0")


def test_parse_positive_rejects_text() -> None:
    """Reject text that is not a number.

    Entity: parse_positive
    Given: no preparation
    Input: raw = "abc"
    Then: Failure(NotAnInteger("abc"))
    Side effects: none
    """
    result = parse_positive("abc")
    assert isinstance(result, Failure)
    assert result.failure() == NotAnInteger("abc")


def test_parse_positive_rejects_non_ascii_digit() -> None:
    """Reject digits outside ASCII that int() cannot parse.

    Entity: parse_positive
    Given: no preparation
    Input: raw = "\u00b2"
    Then: Failure(NotAnInteger("\u00b2"))
    Side effects: none
    """
    result = parse_positive("\u00b2")
    assert isinstance(result, Failure)
    assert result.failure() == NotAnInteger("\u00b2")
