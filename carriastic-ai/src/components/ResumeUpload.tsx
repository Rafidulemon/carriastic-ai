"use client";

import { useState } from "react";

export default function ResumeUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [response, setResponse] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setFile(e.target.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) return alert("Please upload a resume.");

    // Only allow PDF files
    if (file.type !== "application/pdf") {
      return alert("File must be a PDF resume or CV.");
    }

    const formData = new FormData();
    formData.append("resume", file);

    setLoading(true);
    setResponse("");

    try {
      const res = await fetch("http://localhost:8000/career-advice", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        // Show backend error messages
        alert(data.detail || "Error processing the file.");
      } else {
        setResponse(data.result);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      alert("Failed to connect to backend. Make sure FastAPI is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-gray-900 shadow-md shadow-gray-500 rounded-md max-h-[calc(100dvh-20px)] mt-10">
      <h1 className="text-2xl font-bold mb-4 text-white">AI Career Advisor</h1>
      
      <div className="w-full h-full flex gap-4 items-center justify-center">
        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="cursor-pointer border border-white border-[1px] rounded-sm px-2"
        />
        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`cursor-pointer px-4 py-2 rounded-md text-white ${
            loading ? "bg-gray-500" : "bg-gradient-to-r from-blue-500 to-pink-500"
          }`}
        >
          {loading ? "Processing..." : "Get Career Advice"}
        </button>
      </div>

      {response && (
        <div className="mt-6 p-4 rounded-md whitespace-pre-line max-h-[calc(100dvh-250px)] overflow-y-auto bg-gray-800 text-white">
          {response}
        </div>
      )}
    </div>
  );
}
