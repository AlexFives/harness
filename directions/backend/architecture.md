# Backend boundaries

## Layers and dependencies

```text
adapters (http, mcp, storage)
        ↓
application (scenarios, ports)
        ↓
domain (types, invariants)
```

The arrow shows the call direction. The domain does not import the
application layer or adapters. The application layer does not import
adapters.

## Ports

An inbound port names an operation and its result. An outbound port describes
a scenario need: read, write, send, access check.

A port returns types of its own layer. Transport structures and ORM models
stay in adapters.

## Adapters

An inbound adapter validates the request shape, calls the port, and
translates the result into a transport response. An outbound adapter
implements the port and translates external system errors into port errors.

## Test tiers

| Tier | What it checks | Dependencies |
| --- | --- | --- |
| Unit | Invariants and scenarios | None |
| Adapter | HTTP and MCP against the contract | None |
| Integration | Storage, S3, queue | Compose |
| Pilot | Full scenario through the API | Compose |
