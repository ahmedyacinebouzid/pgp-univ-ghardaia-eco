import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  Settings: { voiceresponse: true, bgimg: "/src/img/overview.png" },
};

export const settingsSlice = createSlice({
  name: "Settings",
  initialState,
  reducers: {
    Update: (state, action) => {
      state.Settings[action.payload[0]] = action.payload[1];
    },
    setSettings: (state, action) => {
      state.Settings = action.payload;
    },
  },
});

export const updateSetting = (settingKey, settingValue) => async (dispatch) => {
  dispatch(Update([settingKey, settingValue]));
};
export const { Update, setSettings } = settingsSlice.actions;
export default settingsSlice.reducer;
