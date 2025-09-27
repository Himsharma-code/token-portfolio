import { configureStore } from "@reduxjs/toolkit";
import portfolioReducer, { persistPortfolioState } from "./portfolioSlice";

export const store = configureStore({
  reducer: {
    portfolio: portfolioReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST"],
      },
    }),
});

// Subscribe to store changes and save to localStorage
store.subscribe(() => {
  persistPortfolioState(store.getState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
