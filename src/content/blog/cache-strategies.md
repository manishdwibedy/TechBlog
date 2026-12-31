---
title: "Cache-Aside vs Write-Through: Choosing a Caching Strategy"
description: "A practical comparison of two common cache patterns, their consistency trade-offs and failure modes."
pubDate: 2026-12-29
author: "Manish"
category: "System Design"
tags: ["caching", "distributed-systems", "system-design"]
featured: true
draft: false
---

Caching is easy to describe and surprisingly easy to get wrong. The key design question is not simply whether a cache makes reads faster; it is how the cache stays useful as the underlying data changes.

## Cache-aside

In cache-aside, the application will own the cache population.

1. Read from the cache.
2. On a miss, load from the database.
3. Store the result in the cache.
4. Return the result.

```python
def get_user(user_id):
    cached = cache.get(user_id)
    if cached is not None:
        return cached

    user = database.get_user(user_id)
    if user is not None:
        cache.set(user_id, user, ttl=300)
    return user
```

This pattern is straightforward and only caches data that is requested. The trade-off is that the first read after expiry or eviction pays the database cost.

## Write-through

In write-through, the application writes to the cache and the cache write path synchronously updates the backing store (the exact ordering depends on the implementation).

This can keep frequently read data warm, but adds write-path complexity and can increase write latency.

## Trade-offs

| Dimension | Cache-aside | Write-through |
|---|---|---|
| Read miss | Application loads DB | Often already populated |
| Write path | Update DB, then invalidate/update cache | Cache write coordinates DB update |
| Complexity | Lower | Higher |
| Stale data risk | Invalidation/TTL dependent | Depends on atomicity and failure handling |
| Best fit | Read-heavy workloads | Workloads needing a warm cache |

## Questions to ask in a design review

- What is the acceptable staleness window?
- What happens if the database succeeds but cache invalidation fails?
- Can many requests miss the same key simultaneously (cache stampede)?
- Is the cache a performance optimization or a required part of correctness?
- How will you observe hit rate, evictions, latency and backend load?

## Takeaway

Choose the strategy based on consistency requirements and failure behavior, not only hit rate. Cache-aside is a useful default when the application can tolerate bounded staleness and handle misses. Write-through can be appropriate when keeping data warm is worth the additional write-path coordination.
