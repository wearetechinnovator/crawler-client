import { createSlice } from '@reduxjs/toolkit';


/**
 * All Data Prothom add hoche PropertyList Component a.
 * A single property add, When create new property.
 */

const propertySlice = createSlice({
    name: 'property slice',
    initialState: {
        properties: [],
        currentPropertyId: ''
    },
    reducers: {
        add: (state, action) => {
            state.properties = action.payload;
        },

        clearAll: (state) => {
            state.properties = [];
            state.currentPropertyId = "";
        },

        addCurrentPropertyId: (state, action) => {
            state.currentPropertyId = action.payload;
        }
    }
})


export const { add, clearAll, addCurrentPropertyId } = propertySlice.actions;
export default propertySlice.reducer;