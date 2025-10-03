// file: src/components/TabSelector.tsx

import React from "react";
import { AppTab } from "../types";
import "./TabSelector.css";

interface TabSelectorProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  hasReport: boolean;
}

const TabSelector: React.FC<TabSelectorProps> = ({
  activeTab,
  onTabChange,
  hasReport,
}) => {
  return (
    <div className="tab-selector-container">
      <div
        className={`tab-option ${activeTab === "predict" ? "active" : ""}`}
        onClick={() => onTabChange("predict")}
      >
        <div className="tab-icon-wrapper">
          {/* Prediction Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="tab-icon"
          >
            <path d="M12.75 12.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM7.5 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM5.25 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM7.5 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM10.5 15a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM13.5 12.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM16.5 15.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM16.5 8.25a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Z" />
            <path
              fillRule="evenodd"
              d="M6 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H6Zm1.5 1.5a.75.75 0 0 0-1.5 0v1.5a.75.75 0 0 0 1.5 0V4.5Zm10.5 0a.75.75 0 0 0-1.5 0v1.5a.75.75 0 0 0 1.5 0V4.5Z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="tab-text-content">
          <div className="tab-title">Predict Yield</div>
          <div className="tab-description">
            Predict crop yields and get recommendations
          </div>
        </div>
      </div>

      <div
        className={`tab-option ${activeTab === "chat" ? "active" : ""}`}
        onClick={() => onTabChange("chat")}
      >
        <div className="tab-icon-wrapper">
          {/* Chat Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="tab-icon"
          >
            <path
              fillRule="evenodd"
              d="M4.804 21.644A6.707 6.707 0 0 0 6 21.75a6.75 6.75 0 0 0 6.75-6.75v-2.5a.75.75 0 0 1 1.5 0v2.5a8.25 8.25 0 0 1-8.25 8.25c-1.33 0-2.58-.33-3.686-.902a.75.75 0 0 1 .19-1.405ZM12 2.25a.75.75 0 0 0-.75.75v2.5a.75.75 0 0 0 1.5 0v-2.5A.75.75 0 0 0 12 2.25Z"
              clipRule="evenodd"
            />
            <path d="M12.75 10.5a.75.75 0 0 0-1.5 0v2.5a.75.75 0 0 0 1.5 0v-2.5ZM10.875 6.908a.75.75 0 0 0-1.06 1.06l1.25 1.25a.75.75 0 1 0 1.06-1.06l-1.25-1.25ZM15.188 8.018a.75.75 0 0 0-1.06-1.06l-1.25 1.25a.75.75 0 1 0 1.06 1.06l1.25-1.25ZM6.908 15.188a.75.75 0 0 0-1.06-1.06l-1.25 1.25a.75.75 0 0 0 1.06 1.06l1.25-1.25ZM8.018 6.908a.75.75 0 0 0 1.06-1.06l-1.25-1.25a.75.75 0 0 0-1.06 1.06l1.25 1.25Z" />
          </svg>
        </div>
        <div className="tab-text-content">
          <div className="tab-title">Insights & Q/A</div>
          <div className="tab-description">
            Ask questions and get farming insights
          </div>
        </div>
      </div>

      {hasReport && (
        <div
          className={`tab-option ${activeTab === "report" ? "active" : ""}`}
          onClick={() => onTabChange("report")}
        >
          <div className="tab-icon-wrapper">
            {/* Report Icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="tab-icon"
            >
              <path d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a.375.375 0 0 1-.375-.375V6.75A3.75 3.75 0 0 0 9 3H5.625Z" />
              <path d="M12.971 1.816A5.23 5.23 0 0 1 14.25 1.5h1.875c.414 0 .75.336.75.75v3.375c0 .414-.336.75-.75.75h-1.5a.75.75 0 0 1-.75-.75V3a.75.75 0 0 0-.279-.584Z" />
            </svg>
          </div>
          <div className="tab-text-content">
            <div className="tab-title">Yield Report</div>
            <div className="tab-description">
              View and download your latest report
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TabSelector;
