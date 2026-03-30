"use client";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

const ACCENT_BG = "bg-indigo-500";
const ACCENT_TEXT = "text-indigo-400";
const TITLE = "AI Climate Policy Impact Simulator & Regulatory Analyzer";
const DESC = "Simulate the environmental and economic impacts of a proposed climate policy and compare to enacted precedents.";
const APP_NAME = "ai-climate-policy";

export default function Home() {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (key: string, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs, appName: APP_NAME }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setOutput(data.output);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "policyTitle", label: "Proposed Policy Title / Description", placeholder: "e.g., Mandatory carbon border adjustment, $50/tCO2e fuel tax, Clean electricity standard (CES)", type: "text" },
    { key: "policyType", label: "Policy Instrument Type", placeholder: "e.g., Carbon tax, Cap-and-trade, Clean energy standard, Fuel efficiency standard, Subsidy/incentive, Ban/phase-out", type: "text" },
    { key: "sector", label: "Primary Sector(s) Affected", placeholder: "e.g., Electricity generation, Transportation, Heavy industry, Buildings, Agriculture", type: "text" },
    { key: "region", label: "Jurisdiction", placeholder: "e.g., US federal, California, EU, UK, Global", type: "text" },
    { key: "policyDetails", label: "Key Policy Parameters", placeholder: "e.g., Price: $75/tCO2e, Coverage: 80% of emissions, Revenue use: Rebates to households", type: "text" },
    { key: "goals", label: "Policy Goals", placeholder: "e.g., 50% emissions reduction by 2030, Air quality improvement, Energy independence, Revenue generation", type: "text" },
    { key: "comparablePolicies", label: "Comparable Enacted Policies", placeholder: "e.g., EU ETS, British Columbia carbon tax, California AB 32, IRA clean energy credits", type: "text" },
    { key: "concerns", label: "Key Stakeholder Concerns", placeholder: "e.g., Competitiveness of energy-intensive industries, Regressive impact on low-income households, Regulatory burden on small business", type: "text" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="mb-8">
          <div className={`inline-block px-3 py-1 ${ACCENT_BG} rounded-full text-sm font-medium mb-4`}>
            ⚖️ Climate Policy
          </div>
          <h1 className="text-3xl font-bold mb-2">{TITLE}</h1>
          <p className="text-gray-400">{DESC}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <h2 className={`text-lg font-semibold ${ACCENT_TEXT} mb-4`}>Policy Details</h2>
            <div className="space-y-4">
              {fields.map((f) => (
                <div key={f.key}>
                  <label className="block text-sm text-gray-300 mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    placeholder={f.placeholder}
                    value={inputs[f.key] || ""}
                    onChange={(e) => handleChange(f.key, e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              ))}
              <button
                onClick={handleSubmit}
                disabled={loading}
                className={`w-full mt-2 px-4 py-3 ${ACCENT_BG} text-white font-semibold rounded-lg hover:opacity-90 transition disabled:opacity-50`}
              >
                {loading ? "Simulating Policy Impacts..." : "Generate Impact Simulation"}
              </button>
              {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>
          </div>

          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <h2 className={`text-lg font-semibold ${ACCENT_TEXT} mb-4`}>Simulation & Analysis Output</h2>
            <div className="prose prose-invert prose-sm max-w-none text-gray-300 overflow-auto max-h-[600px]">
              {output ? (
                <ReactMarkdown>{output}</ReactMarkdown>
              ) : (
                <p className="text-gray-500 italic">Your policy impact simulation will appear here...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
