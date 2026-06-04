type StoreListener = () => void;

type Unsubscribe = () => void;

export type EqualityFn<TSelected> = (a: TSelected, b: TSelected) => boolean;

export type Selector<TState, TSelected> = (state: TState) => TSelected;

export type SelectorListener<TSelected> = (
  selected: TSelected,
  previousSelected: TSelected,
) => void;

interface SubscribeSelectorOptions<TSelected> {
  equalityFn?: EqualityFn<TSelected>;
}

interface SelectorSubscription<TState> {
  selector: Selector<TState, unknown>;
  listener: SelectorListener<unknown>;
  equalityFn: EqualityFn<unknown>;
  currentSelected: unknown;
}

interface Store<TState> {
  getState(): TState;
  setState(nextState: TState): void;
  subscribe(listener: StoreListener): Unsubscribe;
  subscribeSelector<TSelected>(
    selector: Selector<TState, TSelected>,
    listener: SelectorListener<TSelected>,
    options?: SubscribeSelectorOptions<TSelected>,
  ): Unsubscribe;
}

export function createStore<TState>(initialState: TState): Store<TState> {
  let state = initialState;
  const listeners = new Set<StoreListener>();
  const selectorSubscriptions = new Set<SelectorSubscription<TState>>();

  return {
    getState() {
      return state;
    },

    setState(nextState) {
      if (Object.is(state, nextState)) {
        return;
      }

      state = nextState;
      const currentListeners = [...listeners];
      const currentSelectorSubscriptions = [...selectorSubscriptions];

      for (const listener of currentListeners) {
        listener();
      }

      for (const subscription of currentSelectorSubscriptions) {
        const nextSelected = subscription.selector(state);

        if (
          subscription.equalityFn(subscription.currentSelected, nextSelected)
        ) {
          continue;
        }

        const previousSelected = subscription.currentSelected;
        subscription.currentSelected = nextSelected;
        subscription.listener(nextSelected, previousSelected);
      }
    },

    subscribe(listener) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },

    subscribeSelector<TSelected>(
      selector: Selector<TState, TSelected>,
      listener: SelectorListener<TSelected>,
      options?: SubscribeSelectorOptions<TSelected>,
    ) {
      const equalityFn = options?.equalityFn ?? Object.is;
      const subscription: SelectorSubscription<TState> = {
        selector,
        listener: (selected, previousSelected) => {
          listener(selected as TSelected, previousSelected as TSelected);
        },
        equalityFn: (a, b) => equalityFn(a as TSelected, b as TSelected),
        currentSelected: selector(state),
      };

      selectorSubscriptions.add(subscription);

      return () => {
        selectorSubscriptions.delete(subscription);
      };
    },
  };
}
