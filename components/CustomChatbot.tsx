// file: src/components/CustomChatbot.tsx
import React, { useState, useEffect, useRef } from "react";
import { Send, MessageCircle, ArrowLeft } from "lucide-react";
import { PredictionResult } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const CustomChatbot = ({
  latestPrediction,
}: {
  latestPrediction: PredictionResult | null;
}) => {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>(
    []
  );
  const [inputValue, setInputValue] = useState("");
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasRecommenderHistory, setHasRecommenderHistory] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        const recResponse = await fetch(
          `${API_BASE_URL}/api/recommendations/initial`
        );
        if (recResponse.ok) {
          const recData = await recResponse.json();
          setRecommendations(recData.recommendations || []);
        }
      } catch (error) {
        console.error("Error initializing recommendations:", error);
      }
    };
    initializeApp();
  }, []);

  // The core function to send a message to the backend.
  // It now accepts a boolean to signal if the question was from a recommendation click.
  const sendMessage = async (
    messageText: string | null = null,
    isRecommended: boolean = false
  ) => {
    const textToSend = messageText || inputValue.trim();
    if (!textToSend) return;

    setIsLoading(true);
    const userMessage = { role: "user", content: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    if (!messageText) setInputValue("");

    // Prepare the request body
    const requestBody = {
      message: textToSend,
      chat_history: messages,
      prediction_context: null,
      // Add the new flag to the request body
      is_recommended_question: isRecommended,
    };

    // If a prediction exists, add its details to the context
    if (latestPrediction) {
      requestBody.prediction_context = {
        crop: latestPrediction.request.cropName,
        season: latestPrediction.request.season,
        parameters: latestPrediction.parameters,
      };
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();
      if (response.ok) {
        const botMessage = { role: "assistant", content: data.answer };
        setMessages((prev) => [...prev, botMessage]);
        setRecommendations(data.recommendations || []);
        setHasRecommenderHistory(true);
      } else {
        throw new Error(data.detail || "Failed to get response");
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I encountered an error." },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  // Handler for when a recommendation button is clicked.
  const handleRecommendationClick = (recText: string) => {
    if (recText === "go_back") {
      fetch(`${API_BASE_URL}/api/recommendations/initial`)
        .then((res) => res.json())
        .then((data) => {
          setRecommendations(data.recommendations || []);
          setHasRecommenderHistory(false);
        });
      return;
    }
    // When a recommendation is clicked, call sendMessage with 'true'.
    sendMessage(recText, true);
  };

  // Handler for pressing the Enter key.
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      // A typed message is NOT a recommended question, so the default `false` is used.
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Messages Display Area */}
      <div className="flex-1 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-gray-500">
              <MessageCircle size={64} className="mx-auto mb-4 text-gray-400" />
              <h2 className="text-xl font-medium mb-2 text-gray-700">
                Welcome to AgriSage AI!
              </h2>
              <p>
                Ask a question or select one from the recommendations below.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 max-w-4xl mx-auto">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-2xl px-5 py-3 rounded-2xl ${
                    message.role === "user"
                      ? "bg-green-600 text-white"
                      : "bg-white border border-gray-200 text-gray-800"
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-wrap">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 text-gray-800 px-5 py-3 rounded-2xl">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Recommended Questions Area */}
      <div className="border-t border-gray-200 bg-gray-100">
        <div className="p-6 max-w-4xl mx-auto">
          <h3 className="text-md font-medium text-gray-700 mb-3">
            Recommended Questions:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {hasRecommenderHistory && (
              <button
                onClick={() => handleRecommendationClick("go_back")}
                className="p-3 text-left bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors flex items-center gap-2 text-gray-600 font-medium"
              >
                <ArrowLeft size={16} />
                Back
              </button>
            )}
            {recommendations.map((rec, index) => (
              <button
                key={index}
                onClick={() => handleRecommendationClick(rec)}
                className="p-3 text-left bg-white hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors text-gray-700 text-sm"
              >
                {rec}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* User Input Area */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto flex gap-4">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your question here..."
            className="flex-1 p-3 bg-gray-100 border border-gray-300 rounded-lg text-gray-800 placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            onClick={() => sendMessage()}
            disabled={isLoading || !inputValue.trim()}
            className="px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2 font-semibold"
          >
            <Send size={18} />
            <span>Send</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomChatbot;
