import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  interactionId: null,
  hcp_name: "",
  interaction_type: "Meeting",
  date: "",
  time: "",
  attendees: "",
  topics_discussed: "",
  materials_shared: "",
  samples_distributed: "",
  sentiment: "Neutral",
  outcomes: "",
  follow_up_actions: "",
};

const interactionSlice = createSlice({
  name: "interaction",
  initialState,
  reducers: {
    updateField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
    },
    fillFromAI: (state, action) => {
      const data = action.payload;
      Object.keys(data).forEach((key) => {
        if (key in state && data[key]) {
          state[key] = data[key];
        }
      });
    },
    resetForm: () => initialState,
  },
});

export const { updateField, fillFromAI, resetForm } = interactionSlice.actions;
export default interactionSlice.reducer;