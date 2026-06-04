# Realtime State Engine

## Vision

Build a small, framework-agnostic realtime state engine that can handle high-frequency updates while keeping subscriptions predictable, testable, and efficient.

---

## Current Architecture

Current state:

```text
createStore
├── getState
├── setState
├── subscribe
└── subscribeSelector (planned)
```

Future direction:

```text
WebSocket
↓
Event Processing
↓
Store
↓
Selector Subscription
↓
React Hook
↓
UI
```

---

## Performance Targets

* [ ] 10,000 events/sec
* [ ] 50,000 events/sec
* [ ] 100,000 events/sec
* [ ] 60 FPS under sustained load

---

## Milestone Status

```text
✅ M1 - External Store Core

⏳ M2 - Selector Subscriptions
  - Design Complete
  - Implementation Pending

⬜ M3 - Benchmark Harness

⬜ M4 - React Adapter

⬜ M5 - Event Batching

⬜ M6 - Worker Support
```

---

## Completed Milestones

### M1 - External Store Core ✅

Implemented:

* createStore<TState>()
* getState()
* setState()
* subscribe()
* unsubscribe()

Completed behaviors:

* Generic state support
* Object.is equality protection
* Listener snapshot safety
* Self-unsubscribe safety
* Cross-unsubscribe safety
* Full unit test coverage

Commit: unavailable (workspace is not currently a Git repository)

Date: 2026-06-04

---

## Current Milestone

### M2 - Selector Subscriptions

Status:
DESIGN COMPLETE ✅
IMPLEMENTATION PENDING ⏳

Goal:

Allow subscriptions to specific state slices.

Target API:

```ts
store.subscribeSelector(
  selector,
  listener,
  options?
)
```

Selected design:

* subscribeSelector API
* selector cache
* Object.is default equality
* custom equality support
* snapshot notification semantics

Success Criteria:

* Subscribers only fire when selected value changes
* Custom equality support
* Full unit test coverage
* No React dependency

---

## Planned Milestones

### M3 - Benchmark Harness

Goals:

* Synthetic event generator
* Store update throughput measurements
* Selector notification isolation checks
* FPS metrics
* Memory metrics

Benchmark success criteria:

* 1,000 subscribers
* 10,000 subscribers
* 100,000 updates
* notification counts
* update latency

---

### M4 - React Adapter

Goals:

* useSyncExternalStore
* useRealtimeSelector
* Render minimization
* Benchmark-informed integration

---

### M5 - Event Batching

Goals:

* Configurable batching
* Update coalescing
* Benchmark comparison

---

### M6 - Worker Support

Goals:

* Worker processing
* Message passing
* Main-thread reduction

---

## Deferred Ideas

These are intentionally postponed:

* SharedArrayBuffer
* Framework adapters beyond React
* Priority queues
* Distributed state synchronization
* Persistence
* SSR

---

## Open Decisions

* Should selectors support fireImmediately?
* Should batching occur at store level or adapter level?
* Should workers be optional or first-class?
* Should the React adapter live in a separate package?

---

## Success Definition

The project succeeds if:

* 100,000 updates can be processed
* Unaffected subscribers are not notified
* React components rerender only when selected data changes
* Public API remains small and understandable

---

## Architecture Decisions

### ADR-001

Use external store architecture instead of React state.

Reason:

Avoid React render bottlenecks during high-frequency updates.

### ADR-002

Use selector subscriptions before introducing React integration.

Reason:

Performance improvements should exist independently of React.

---

## Current Next Step

Implement selector subscriptions.

Completion requirements:

* all selector tests passing
* benchmark proving unaffected subscribers are not notified
* no React dependency
