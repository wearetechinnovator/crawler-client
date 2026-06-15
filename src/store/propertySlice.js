import { createSlice } from '@reduxjs/toolkit';


/**
 * All Data Prothom add hoche PropertyList Component a.
 * A single property add, When create new property.
 */

const propertySlice = createSlice({
    name: 'property slice',
    initialState: [],
    reducers: {
        add: (state, action) => {
            const property = action.payload; // incoming property arr;
            return state = [...property];
        }
    }
})


export const { add } = propertySlice.actions;
export default propertySlice.reducer;