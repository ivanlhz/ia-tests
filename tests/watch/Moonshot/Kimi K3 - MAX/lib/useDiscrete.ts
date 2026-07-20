import { useSyncExternalStore } from "react";
import { getSnapshot, store, subscribe, type DiscreteState } from "./store";

/** Subscribe to the discrete (non-per-frame) slice of the store. */
export function useDiscrete(): DiscreteState {
  return useSyncExternalStore(subscribe, getSnapshot, () => store.discrete);
}
