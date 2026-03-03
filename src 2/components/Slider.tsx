import React from "react";

type Props = {
  label?: string;
  min?: number;
  max?: number;
  defaultValue?: number;
};

export const Slider: React.FC<Props> = ({ label, min = 0, max = 10, defaultValue = 5 }) => {
  return (
    <label style={{ display: "block", width: "100%" }}>
      {label && <span className="subtle">{label}</span>}
      <input type="range" min={min} max={max} defaultValue={defaultValue} style={{ width: "100%" }} />
    </label>
  );
};
