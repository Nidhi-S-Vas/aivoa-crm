import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  messages: [
    {
      role: "ai",
      content: "Hi! I'm your AI assistant. Describe your interaction with an HCP and I'll fill in the form for you.\n\nExample: \"Today I met Dr. Arjun at City Hospital, discussed Product X efficacy, he was positive, shared brochures and samples.\"",
    },
  ],
  loading: false,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    resetChat: () => initialState,
  },
});

export const { addMessage, setLoading, resetChat } = chatSlice.actions;
export default chatSlice.reducer;