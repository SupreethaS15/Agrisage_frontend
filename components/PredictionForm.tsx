import React, { useState, useEffect, useRef } from "react";
import { FarmerProfile, PredictionRequest, PredictionResult } from "../types";
import "./PredictionForm.css";

declare var L: any;

interface Window {
  L?: any; // Leaflet will be attached here dynamically
}

interface PredictionFormProps {
  profile: FarmerProfile;
  isLoading: boolean;
  onPredictionStart: () => void;
  onPredictionSuccess: (result: PredictionResult) => void;
  onPredictionError: (message: string) => void;
}

const PredictionForm: React.FC<PredictionFormProps> = ({
  profile,
  isLoading,
  onPredictionStart,
  onPredictionSuccess,
  onPredictionError,
}) => {
  const [cropName, setCropName] = useState("");
  const [acres, setAcres] = useState(10);
  const [season, setSeason] = useState<"Kharif" | "Rabi" | "All-Year">(
    "Kharif"
  );
  const [year, setYear] = useState<number | "">("");
  const [sowingDate, setSowingDate] = useState("");
  const [latitude, setLatitude] = useState(20.5937);
  const [longitude, setLongitude] = useState(78.9629);

  const [locationInputMode, setLocationInputMode] = useState<"manual" | "map">(
    "manual"
  );

  const [mapLoaded, setMapLoaded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const defaultCrops = ["Maize", "Rice", "Soya"];

  useEffect(() => {
    if (profile.crops.length > 0) {
      const firstCrop = profile.crops[0];
      if (defaultCrops.includes(firstCrop.name)) setCropName(firstCrop.name);
      setAcres(firstCrop.area);
      setSeason(firstCrop.sowingSeason);
    }
  }, [profile]);

  useEffect(() => {
    const currentYear = year;
    let defaultDate = "";
    switch (season) {
      case "Kharif":
        defaultDate = `${currentYear}-06-15`;
        break;
      case "Rabi":
        defaultDate = `${currentYear}-11-15`;
        break;
      case "All-Year":
        defaultDate = `${currentYear}-01-15`;
        break;
    }
    setSowingDate(defaultDate);
  }, [season, year]);

  useEffect(() => {
    if (locationInputMode === "map" && !mapLoaded) {
      const cssLink = document.createElement("link");
      cssLink.rel = "stylesheet";
      cssLink.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(cssLink);
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = () => setMapLoaded(true);
      document.head.appendChild(script);
    }
  }, [locationInputMode, mapLoaded]);

  useEffect(() => {
    if (
      locationInputMode === "map" &&
      mapLoaded &&
      mapRef.current &&
      !mapInstanceRef.current &&
      window.L
    ) {
      initializeLeafletMap();
    }
  }, [locationInputMode, mapLoaded, latitude, longitude]);

  const initializeLeafletMap = () => {
    if (!mapRef.current || !window.L) return;
    if (mapInstanceRef.current) mapInstanceRef.current.remove();
    const map = window.L.map(mapRef.current).setView([latitude, longitude], 6);
    window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '© <a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const marker = window.L.marker([latitude, longitude], {
      draggable: true,
    }).addTo(map);
    marker.on("dragend", function (e: any) {
      const position = e.target.getLatLng();
      setLatitude(Number(position.lat.toFixed(6)));
      setLongitude(Number(position.lng.toFixed(6)));
    });
    map.on("click", function (e: any) {
      const { lat, lng } = e.latlng;
      setLatitude(Number(lat.toFixed(6)));
      setLongitude(Number(lng.toFixed(6)));
      marker.setLatLng([lat, lng]);
    });
    mapInstanceRef.current = map;
  };

  // --- THIS IS THE FIRST FIX ---
  // Replace 'showMap' with a check on 'locationInputMode'
  useEffect(() => {
    if (
      mapInstanceRef.current &&
      locationInputMode === "map" &&
      mapLoaded &&
      window.L
    ) {
      const map = mapInstanceRef.current;
      map.eachLayer((layer: any) => {
        if (layer instanceof window.L.Marker) {
          layer.setLatLng([latitude, longitude]);
        }
      });
      map.setView([latitude, longitude], map.getZoom());
    }
  }, [latitude, longitude, locationInputMode, mapLoaded]);
  // --- END OF FIRST FIX ---

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(Number(position.coords.latitude.toFixed(6)));
          setLongitude(Number(position.coords.longitude.toFixed(6)));
          setLocationInputMode("manual");
        },
        () => {
          alert("Unable to get your current location.");
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  // --- THIS IS THE SECOND FIX ---
  const handleSearchLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchError("Please enter a location to search.");
      return;
    }
    setSearchLoading(true);
    setSearchError(null);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          searchQuery
        )}&format=json&limit=1`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setLatitude(Number(parseFloat(lat).toFixed(6)));
        setLongitude(Number(parseFloat(lon).toFixed(6)));
        setSearchQuery(data[0].display_name);
        // Replace 'setShowMap(true)' with setting the mode
        setLocationInputMode("map");
      } else {
        setSearchError("Location not found. Please try a different query.");
      }
    } catch (error) {
      setSearchError("An error occurred while searching.");
    } finally {
      setSearchLoading(false);
    }
  };
  // --- END OF SECOND FIX ---

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onPredictionStart();
    try {
      const payload = {
        year,
        season: season.toLowerCase(),
        crop: cropName,
        geometry: { type: "Point", coordinates: [longitude, latitude] },
        sowing_date: sowingDate,
      };
      const response = await fetch("http://127.0.0.1:8000/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server error: ${response.status}`);
      }
      const apiResponse: PredictionResponse = await response.json();
      const requestData: PredictionRequest = {
        cropName: cropName,
        acres: acres,
        season: season,
        year: year,
        latitude: latitude, // <-- ADD THIS from component state
        longitude: longitude, // <-- ADD THIS from component state
        sowing_date: sowingDate, // <-- ADD THIS from component state
      };
      const resultForParent: PredictionResult = {
        request: requestData,
        ...apiResponse,
      };
      onPredictionSuccess(resultForParent);
    } catch (err: any) {
      console.error("Error submitting prediction:", err);
      onPredictionError(err.message || "An unknown error occurred");
    }
  };

  const cropOptions = Array.from(
    new Set([
      ...profile.crops
        .map((c) => c.name)
        .filter((c) => defaultCrops.includes(c)),
      ...defaultCrops,
    ])
  ).sort();

  return (
    <div className="prediction-form-container clean-ui">
      <form onSubmit={handleSubmit} className="prediction-form">
        <div className="grid-2cols">
          <div>
            <label htmlFor="cropName">Crop Name</label>
            <select
              id="cropName"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              required
            >
              <option value="">Select Crop</option>
              {cropOptions.map((crop, index) => (
                <option key={index} value={crop}>
                  {crop}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="acres">Area (acres)</label>
            <input
              type="number"
              id="acres"
              value={acres}
              onChange={(e) => setAcres(Number(e.target.value))}
              min="0.1"
              step="0.1"
              required
            />
          </div>
          <div>
            <label htmlFor="season">Season</label>
            <select
              id="season"
              value={season}
              onChange={(e) =>
                setSeason(e.target.value as "Kharif" | "Rabi" | "All-Year")
              }
              required
            >
              <option value="Kharif">Kharif</option>
              <option value="Rabi">Rabi</option>
              <option value="All-Year">All-Year</option>
            </select>
          </div>
          <div>
            <label htmlFor="year">Year</label>
            <input
              type="number"
              id="year"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              min={new Date().getFullYear()}
              required
            />
          </div>
        </div>

        <div className="location-section">
          <h3 className="form-section-title">Farm Location</h3>
          <div className="location-mode-selector">
            <button
              type="button"
              className={`location-mode-button ${
                locationInputMode === "map" ? "secondary" : "inactive"
              }`}
              onClick={() => setLocationInputMode("map")}
            >
              Show Map
            </button>
            <button
              type="button"
              className="location-mode-button primary"
              onClick={handleGetCurrentLocation}
            >
              Use My Location
            </button>
            <button
              type="button"
              className={`location-mode-button ${
                locationInputMode === "manual" ? "secondary" : "inactive"
              }`}
              onClick={() => setLocationInputMode("manual")}
            >
              Manual Entry
            </button>
          </div>

          {locationInputMode === "manual" && (
            <div className="manual-inputs-container">
              <div className="grid-2cols">
                <div>
                  <label htmlFor="latitude">Latitude</label>
                  <input
                    type="number"
                    id="latitude"
                    value={latitude}
                    onChange={(e) => setLatitude(Number(e.target.value))}
                    step="0.000001"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="longitude">Longitude</label>
                  <input
                    type="number"
                    id="longitude"
                    value={longitude}
                    onChange={(e) => setLongitude(Number(e.target.value))}
                    step="0.000001"
                    required
                  />
                </div>
              </div>
              <div className="mt-4">
                <label htmlFor="sowingDate">Sowing Date</label>
                <input
                  type="date"
                  id="sowingDate"
                  value={sowingDate}
                  onChange={(e) => setSowingDate(e.target.value)}
                  required
                />
              </div>
              <div className="mt-4">
                <label htmlFor="locationSearch">Search for a location</label>
                <div className="search-wrapper">
                  <input
                    type="text"
                    id="locationSearch"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g., Bengaluru, India"
                  />
                  <button
                    type="button"
                    onClick={handleSearchLocation}
                    disabled={searchLoading}
                  >
                    {searchLoading ? "..." : "Search"}
                  </button>
                </div>
                {searchError && <p className="text-red-600">{searchError}</p>}
              </div>
            </div>
          )}

          {locationInputMode === "map" && (
            <div className="map-container active">
              <p>
                Click on the map or drag the marker to select your farm
                location.
              </p>
              <div ref={mapRef} className="map-container-inner">
                {!mapLoaded && (
                  <div className="map-loading">Loading Map...</div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="button-submit-yield"
          >
            {isLoading ? "Generating Prediction..." : "Get Yield Prediction"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PredictionForm;
