// file: src/components/Onboarding.tsx

import React, { useState } from "react";
import { FarmerProfile } from "../types";
import BotIcon from "./BotIcon";
import "./Onboarding.css";

interface OnboardingProps {
  onProfileSubmit: (profile: FarmerProfile) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onProfileSubmit }) => {
  const [farmerName, setFarmerName] = useState("");
  const [farmName, setFarmName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmerName.trim() || !farmName.trim()) {
      setError("Please enter both your name and your farm name.");
      return;
    }
    setError(null);

    // Create a mock/default farmer profile to pass to the main app
    const profileData: FarmerProfile = {
      id: `farmer-${Date.now()}`,
      farmerName: farmerName.trim(),
      farmName: farmName.trim(),
      farmSize: 50, // Default value
      location: "Default Location, India", // Default value
      crops: [
        // Default crops to get started
        { name: "Wheat", area: 25, sowingSeason: "Rabi" },
        { name: "Rice", area: 25, sowingSeason: "Kharif" },
      ],
    };

    // This is the crucial call that updates the state in App.tsx
    onProfileSubmit(profileData);
  };

  return (
    <div className="onboarding-container">
      <div className="onboarding-card">
        <div className="onboarding-header">
          <div className="logo-container">
            <BotIcon className="logo-icon" />
          </div>
          <h1>Welcome to AgriSage</h1>
          <p>
            Your AI farming companion. Let's get started by setting up your
            profile.
          </p>
        </div>

        <form className="onboarding-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="farmerName">Your Name</label>
            <input
              id="farmerName"
              type="text"
              value={farmerName}
              onChange={(e) => setFarmerName(e.target.value)}
              placeholder="e.g., Sanjai Kumar"
            />
          </div>
          <div className="input-group">
            <label htmlFor="farmName">Your Farm's Name</label>
            <input
              id="farmName"
              type="text"
              value={farmName}
              onChange={(e) => setFarmName(e.target.value)}
              placeholder="e.g., Green Valley Farms"
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="get-started-button">
            Get Started
          </button>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;
