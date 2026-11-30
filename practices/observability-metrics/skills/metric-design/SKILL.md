---
name: metric-design
description: Design a metric with a name, type, labels, and buckets without creating cardinality.
---

# Metric

1. State the question the metric answers and its owner.
2. Choose the type: a counter for events, a histogram for latency and sizes,
   a gauge only for instantaneous values.
3. Build the name from domain, object, and unit.
4. List the labels and check that every set is known and bounded.
5. For a histogram set buckets for the SLO.
6. Add a panel or an alert that uses the metric.
7. Check that the metric does not duplicate an existing one.
