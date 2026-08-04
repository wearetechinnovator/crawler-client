import React from "react";

const Shimmer = ({ width = "100%", height = "20px", radius = "8px", className = "" }) => (
  <div
    className={`shimmer ${className}`}
    style={{ width, height, borderRadius: radius }}
  />
);

export default Shimmer;