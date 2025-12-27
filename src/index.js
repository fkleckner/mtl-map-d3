import React from "react";
import ReactDOM from "react-dom/client";
import RenderMap from "./Map";

const svgelement = document.getElementById("default-svg");

// Get screen dimensions
const screenwidth = window.innerWidth;
const screenheight = window.innerHeight;

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <RenderMap
      svgelement={svgelement}
      width={screenwidth}
      height={screenheight}
    />
  </React.StrictMode>
);
