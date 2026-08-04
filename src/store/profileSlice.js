import { createSlice } from '@reduxjs/toolkit';



const profileSlice = createSlice({
    name: 'profile',
    initialState: {},
    reducers: {
        add: (state, action) => {
            const data = action.payload;
            return { ...state, ...data };
        }
    }
})

export const { add } = profileSlice.actions;
export default profileSlice.reducer;