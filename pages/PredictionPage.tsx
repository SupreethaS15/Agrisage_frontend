// file: src/pages/PredictionPage.tsx

import React, { useState } from "react";
import PredictionForm from "../components/PredictionForm";
import PredictionResult from "../components/PredictionResult";
import { FarmerProfile, PredictionResponse } from "../types";

// A mock farmer profile for demonstration
const mockProfile: FarmerProfile = {
  id: "farmer123",
  name: "Rajesh Kumar",
  location: "Punjab, India",
  farmSize: 50,
  crops: [
    { name: "Wheat", area: 30, sowingSeason: "Rabi" },
    { name: "Rice", area: 20, sowingSeason: "Kharif" },
  ],
};

const PredictionPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [predictionResult, setPredictionResult] =
    useState<PredictionResponse | null>(null);

  const handlePredictionStart = () => {
    setIsLoading(true);
    setError(null);
    setPredictionResult(null);
  };

  const handlePredictionSuccess = (result: PredictionResponse) => {
    setPredictionResult(result);
    setIsLoading(false);
  };

  const handlePredictionError = (message: string) => {
    setError(message);
    setIsLoading(false);
  };

  return (
    <div className="prediction-page-layout">
      <main>
        <PredictionForm
          profile={mockProfile}
          isLoading={isLoading}
          onPredictionStart={handlePredictionStart}
          onPredictionSuccess={handlePredictionSuccess}
          onPredictionError={handlePredictionError}
        />
        {isLoading && (
          <div className="loading-indicator">Generating Prediction...</div>
        )}
        {error && <div className="error-message">{error}</div>}
        {predictionResult && !isLoading && (
          <PredictionResult result={predictionResult} />
        )}
      </main>
    </div>
  );
};

export default PredictionPage;
