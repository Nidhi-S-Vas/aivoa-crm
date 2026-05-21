import React from "react";
import { Provider } from "react-redux";
import { store } from "./store/store";
import LogInteractionScreen from "./components/LogInteractionScreen";
import "./index.css";

function App() {
  return (
    <Provider store={store}>
      <div className="app-container">
        <header className="app-header">
          <div className="header-brand">
            <span className="brand-dot" />
            <span className="brand-name">AIVOA.AI</span>
            <span className="brand-divider">|</span>
            <span className="brand-module">HCP CRM</span>
          </div>
          <span className="header-rep">Rep: Medical Representative</span>
        </header>
        <LogInteractionScreen />
      </div>
    </Provider>
  );
}

export default App;