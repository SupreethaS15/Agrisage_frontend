// file: src/components/PredictionResult.tsx

import React from "react";
import { PredictionResponse } from "../types";
import "./PredictionResult.css";

interface PredictionResultProps {
  result: PredictionResponse;
}

const PredictionResult: React.FC<PredictionResultProps> = ({ result }) => {
  return (
    <div className="prediction-result-container">
      <h3>Prediction Results</h3>
      <div className="result-card">
        <div className="result-item">
          <span className="result-label">Predicted Yield</span>
          <span className="result-value">
            {result.predicted_yield.toFixed(2)}
            <small> quintals/acre</small>
          </span>
        </div>
      </div>
      {result.warnings && result.warnings.length > 0 && (
        <div className="warnings-card">
          <h4>Potential Issues</h4>
          <ul>
            {result.warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PredictionResult;
