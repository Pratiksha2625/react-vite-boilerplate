import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from 'react-redux';
import type { RootState, AppDispatch } from '@store/index';

// Typed Redux hooks
// - `useAppDispatch`: dispatch actions with correct types
// - `useAppSelector`: select state with `RootState` inference
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
