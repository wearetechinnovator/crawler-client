import { configureStore } from '@reduxjs/toolkit';
import propertySlice from './propertySlice';
import profileSlice from './profileSlice';


export const store = configureStore({
  reducer: {
    property: propertySlice,
    profile: profileSlice
  },
})
