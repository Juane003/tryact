type Setter<in out T> = {
  <U extends T>(value: Exclude<U, Function>): U;
  <U extends T>(value: (prev: T) => U): U;
  <U extends T>(): U;
};

type Getter<T> = () => T;

type State<T> = [Getter<T>, Setter<T>];

type Running = {
  execute: () => void;
  dependencies: Set<Subscription>;
};

type Subscription = Set<Running>;

const stack: Running[] = [];

function subscribe(running: Running, subscriptions: Subscription) {
  subscriptions.add(running);
  running.dependencies.add(subscriptions);
}

function createState<T>(initialValue: T): State<T>;
function createState<T>(): State<T | undefined>;
function createState<T>(initialValue?: T): State<T | undefined> {
  const subs = new Set<Running>();

  const get = () => {
    const current = stack.at(-1);
    if (current) subscribe(current, subs);
    return initialValue;
  };

  const set = (nextValue?: any) => {
    if (typeof nextValue === "function") {
      initialValue = nextValue(initialValue);
    } else {
      initialValue = nextValue;
    }

    for (const sub of [...subs]) {
      sub.execute();
    }
  };

  return [get, set];
}

function onCleanup(running: Running) {
  for (const dep of running.dependencies) {
    dep.delete(running);
  }
  running.dependencies.clear();
}

function createEffect(fn: () => void) {
  const execute = () => {
    onCleanup(running);
    stack.push(running);
    try {
      fn();
    } finally {
      stack.pop();
    }
  };

  const running: Running = {
    execute,
    dependencies: new Set(),
  };

  execute();
}

const createMemo = <T>(fn: () => T): Getter<T> => {
  const [get, set] = createState<T>(fn());
  createEffect(() => {
    const value = fn();
    set(() => value);
  });
  return get;
};

export { createState, createEffect, createMemo, onCleanup };
