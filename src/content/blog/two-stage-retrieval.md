---
title: "Building a Two-Stage Retrieval Pipeline"
description: "A practical introduction to candidate retrieval with a bi-encoder and relevance reranking with a cross-encoder."
pubDate: 2026-12-30
author: "Manish"
category: "Generative AI"
tags: ["RAG", "embeddings", "sentence-transformers", "retrieval"]
featured: true
draft: false
---

Retrieval quality is one of the foundations of a useful retrieval-augmented generation (RAG) system. A common design is to retrieve a reasonably broad set of candidates quickly, then spend more compute evaluating the strongest candidates carefully.

This pattern is called **two-stage retrieval**.

## The two stages

1. **Candidate retrieval:** A bi-encoder independently embeds the query and documents. Similarity search finds the top-*k* candidates efficiently.
2. **Reranking:** A cross-encoder evaluates each query-document pair together and assigns a relevance score. Keep the top-*n* after reranking.

The bi-encoder is optimized for efficient retrieval across a corpus. The cross-encoder is more expressive for pairwise relevance, but usually too expensive to run against every document in a large collection.

## Example with Sentence Transformers

The following sketch uses `all-MiniLM-L6-v2` for candidate retrieval and `cross-encoder/ms-marco-MiniLM-L-6-v2` for reranking.

```python
from sentence_transformers import SentenceTransformer, CrossEncoder
from sentence_transformers.util import cos_sim

bi_encoder = SentenceTransformer("all-MiniLM-L6-v2")
cross_encoder = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")

# documents: list[str]
# query: str
doc_embeddings = bi_encoder.encode(
    documents,
    convert_to_tensor=True,
    normalize_embeddings=True,
)
query_embedding = bi_encoder.encode(
    query,
    convert_to_tensor=True,
    normalize_embeddings=True,
)

similarities = cos_sim(query_embedding, doc_embeddings)[0]
candidate_indices = similarities.topk(k=20).indices.tolist()

pairs = [(query, documents[i]) for i in candidate_indices]
scores = cross_encoder.predict(pairs)

ranked = sorted(
    zip(candidate_indices, scores),
    key=lambda item: float(item[1]),
    reverse=True,
)

top_results = {
    original_index: round(float(score), 2)
    for original_index, score in ranked[:5]
}
```

## Important implementation details

- `cos_sim` is available from `sentence_transformers.util`; it is not a method on the model.
- Keep the original document index when reranking so the result can be mapped back to the source corpus.
- Cross-encoder scores are ranking signals, not calibrated probabilities. A score of `0.82` should not automatically be interpreted as an 82% chance of relevance.
- Tune candidate `top_k` and final `top_n` against a labelled evaluation set. Larger candidate pools can improve recall, but increase reranking cost.
- For large corpora, use an approximate nearest-neighbour index rather than encoding and comparing every document on every query.

## What I would measure

| Metric | What it tells you |
|---|---|
| Recall@K | Whether relevant documents appear in the candidate set |
| MRR / nDCG | Whether relevant documents rank near the top |
| p50 / p95 latency | Typical and tail response time |
| Reranker throughput | Cost of scoring candidate pairs |
| Context precision | How much retrieved context is actually useful |

## Takeaway

Two-stage retrieval is a useful quality/latency compromise: a bi-encoder narrows the search space, and a cross-encoder improves ordering among those candidates. The right values for *k* and *n* depend on corpus size, latency budget and retrieval evaluation—not guesswork.

*This is a starting implementation note. Add benchmark results from your own corpus before treating any configuration as a production recommendation.*
