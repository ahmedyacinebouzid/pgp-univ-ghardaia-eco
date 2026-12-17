import { configureStore } from "@reduxjs/toolkit";

import generalReducer from "./slices/generalinfoSlice";
export const store = configureStore({
  reducer: {
    generalInfo: generalReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});
