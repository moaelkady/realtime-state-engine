import { describe, expect, expectTypeOf, it, vi } from "vitest";

import { createStore } from "./store";

describe("createStore", () => {
  it("returns the initial state", () => {
    const store = createStore(0);

    expect(store.getState()).toBe(0);
  });

  it("updates the current state", () => {
    const store = createStore(0);

    store.setState(1);

    expect(store.getState()).toBe(1);
  });

  it("notifies subscribers when state changes", () => {
    const store = createStore(0);
    const listener = vi.fn();

    store.subscribe(listener);
    store.setState(1);

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("does not notify subscribers when setting the same primitive value", () => {
    const store = createStore(1);
    const listener = vi.fn();

    store.subscribe(listener);
    store.setState(1);

    expect(listener).not.toHaveBeenCalled();
  });

  it("does not notify subscribers when setting the same object reference", () => {
    const state = { count: 0 };
    const store = createStore(state);
    const listener = vi.fn();

    store.subscribe(listener);
    store.setState(state);

    expect(listener).not.toHaveBeenCalled();
  });

  it("supports multiple subscribers", () => {
    const store = createStore(0);
    const firstListener = vi.fn();
    const secondListener = vi.fn();

    store.subscribe(firstListener);
    store.subscribe(secondListener);
    store.setState(1);

    expect(firstListener).toHaveBeenCalledTimes(1);
    expect(secondListener).toHaveBeenCalledTimes(1);
  });

  it("does not notify unsubscribed listeners", () => {
    const store = createStore(0);
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.setState(1);

    expect(listener).not.toHaveBeenCalled();
  });

  it("allows a listener to unsubscribe itself during notification", () => {
    const store = createStore(0);
    let unsubscribe = () => {};
    const listener = vi.fn(() => {
      unsubscribe();
    });

    unsubscribe = store.subscribe(listener);
    store.setState(1);
    store.setState(2);

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("uses a listener snapshot when a listener unsubscribes another listener", () => {
    const store = createStore(0);
    let unsubscribeSecondListener = () => {};
    const firstListener = vi.fn(() => {
      unsubscribeSecondListener();
    });
    const secondListener = vi.fn();

    store.subscribe(firstListener);
    unsubscribeSecondListener = store.subscribe(secondListener);
    store.setState(1);
    store.setState(2);

    expect(firstListener).toHaveBeenCalledTimes(2);
    expect(secondListener).toHaveBeenCalledTimes(1);
  });

  it("notifies selector subscribers when the selected value changes", () => {
    const store = createStore({ btc: { price: 100 } });
    const listener = vi.fn();

    store.subscribeSelector((state) => state.btc.price, listener);
    store.setState({ btc: { price: 101 } });

    expect(listener).toHaveBeenCalledWith(101, 100);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("does not notify selector subscribers when the selected primitive is unchanged", () => {
    const store = createStore({ btc: { price: 100, volume: 10 } });
    const listener = vi.fn();

    store.subscribeSelector((state) => state.btc.price, listener);
    store.setState({ btc: { price: 100, volume: 11 } });

    expect(listener).not.toHaveBeenCalled();
  });

  it("does not notify selector subscribers when the selected object reference is unchanged", () => {
    const btc = { price: 100 };
    const store = createStore({ btc, eth: { price: 200 } });
    const listener = vi.fn();

    store.subscribeSelector((state) => state.btc, listener);
    store.setState({ btc, eth: { price: 201 } });

    expect(listener).not.toHaveBeenCalled();
  });

  it("does not notify selector subscribers when state changes outside the selected slice", () => {
    const store = createStore({
      btc: { price: 100 },
      eth: { price: 200 },
    });
    const listener = vi.fn();

    store.subscribeSelector((state) => state.btc.price, listener);
    store.setState({
      btc: { price: 100 },
      eth: { price: 201 },
    });

    expect(listener).not.toHaveBeenCalled();
  });

  it("returns an unsubscribe function for selector subscribers", () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();

    const unsubscribe = store.subscribeSelector(
      (state) => state.count,
      listener,
    );
    unsubscribe();
    store.setState({ count: 1 });

    expect(listener).not.toHaveBeenCalled();
  });

  it("allows a selector listener to unsubscribe itself during notification", () => {
    const store = createStore({ count: 0 });
    let unsubscribe = () => {};
    const listener = vi.fn(() => {
      unsubscribe();
    });

    unsubscribe = store.subscribeSelector((state) => state.count, listener);
    store.setState({ count: 1 });
    store.setState({ count: 2 });

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("uses a selector listener snapshot when one selector listener unsubscribes another", () => {
    const store = createStore({ count: 0 });
    let unsubscribeSecondListener = () => {};
    const firstListener = vi.fn(() => {
      unsubscribeSecondListener();
    });
    const secondListener = vi.fn();

    store.subscribeSelector((state) => state.count, firstListener);
    unsubscribeSecondListener = store.subscribeSelector(
      (state) => state.count,
      secondListener,
    );
    store.setState({ count: 1 });
    store.setState({ count: 2 });

    expect(firstListener).toHaveBeenCalledTimes(2);
    expect(secondListener).toHaveBeenCalledTimes(1);
  });

  it("does not notify selector listeners added during notification until the next change", () => {
    const store = createStore({ count: 0 });
    const addedListener = vi.fn();
    const firstListener = vi.fn(() => {
      store.subscribeSelector((state) => state.count, addedListener);
    });

    store.subscribeSelector((state) => state.count, firstListener);
    store.setState({ count: 1 });

    expect(addedListener).not.toHaveBeenCalled();

    store.setState({ count: 2 });

    expect(addedListener).toHaveBeenCalledTimes(1);
    expect(addedListener).toHaveBeenCalledWith(2, 1);
  });

  it("uses a custom equality function for selector subscribers", () => {
    const store = createStore({ price: 100 });
    const listener = vi.fn();

    store.subscribeSelector((state) => state.price, listener, {
      equalityFn: (a, b) => Math.abs(a - b) < 5,
    });
    store.setState({ price: 103 });

    expect(listener).not.toHaveBeenCalled();

    store.setState({ price: 106 });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith(106, 100);
  });

  it("does not notify a selector subscriber for repeated unrelated high-frequency updates", () => {
    const store = createStore({
      btc: { price: 100 },
      eth: { price: 200 },
    });
    const listener = vi.fn();

    store.subscribeSelector((state) => state.btc.price, listener);

    for (let price = 201; price <= 300; price += 1) {
      store.setState({
        btc: { price: 100 },
        eth: { price },
      });
    }

    expect(listener).not.toHaveBeenCalled();
  });

  it("preserves the generic state type", () => {
    const store = createStore<{ count: number }>({ count: 0 });

    expectTypeOf(store.getState()).toEqualTypeOf<{ count: number }>();

    store.setState({ count: 1 });

    expect(store.getState()).toEqual({ count: 1 });
  });

  it("preserves the generic selector value type", () => {
    const store = createStore<{ btc: { price: number } }>({
      btc: { price: 100 },
    });

    store.subscribeSelector(
      (state) => state.btc.price,
      (selected, previousSelected) => {
        expectTypeOf(selected).toEqualTypeOf<number>();
        expectTypeOf(previousSelected).toEqualTypeOf<number>();
      },
    );
  });
});
