// Based on createEffect, we will try to create a root that will be used to store the reactive values

const createRoot = () => {
  const root = {
    dispose: [],
    mapped: [],
    prevList: [],
  };
};
