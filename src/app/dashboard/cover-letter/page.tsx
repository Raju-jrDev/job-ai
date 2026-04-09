"use client";

import { useState } from "react";
import {
  Sparkles,
  Mail,
  Loader2,
  Copy,
  Check,
  Download,
  AlertCircle,
} from "lucide-react";

export default function CoverLetterPage() {
  const [jobDescription, setJobDescription] = useState("");
  const [tone, setTone] = useState("professional");
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!jobDescription.trim()) return;
    setLoading(true);
    setError("");
    setContent("");

    try {
      const res = await fetch("/api/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, tone }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setContent(data.content);
      }
    } catch {
      setError("Failed to generate cover letter.");
    }
    setLoading(false);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cover-letter.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
        Paste a job description and select a tone. AI will generate a personalized cover letter using your profile.
      </p>

      <div className="resume-builder">
        {/* Left - Input */}
        <div className="resume-input-panel">
          <div className="card">
            <div className="form-group" style={{ marginBottom: "1rem" }}>
              <label className="form-label">Job Description</label>
              <textarea
                className="form-input form-textarea"
                placeholder="Paste the job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={10}
                style={{ minHeight: "200px" }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: "1rem" }}>
              <label className="form-label">Tone</label>
              <select
                className="dropdown-select"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
              >
                <option value="professional">Professional</option>
                <option value="conversational">Conversational</option>
                <option value="enthusiastic">Enthusiastic</option>
              </select>
            </div>

            <button
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={loading || !jobDescription.trim()}
              style={{ width: "100%" }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Generate Cover Letter
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="card" style={{ marginTop: "1rem", borderColor: "rgba(255,82,82,0.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--accent-red)", fontSize: "0.85rem" }}>
                <AlertCircle size={18} />
                {error}
              </div>
            </div>
          )}
        </div>

        {/* Right - Preview */}
        <div>
          {loading && (
            <div className="ai-processing" style={{ background: "white", borderRadius: "var(--radius-lg)", minHeight: "40vh" }}>
              <div className="ai-processing-icon" style={{ background: "rgba(108,92,231,0.2)" }}>
                <Sparkles size={28} color="#6c5ce7" />
              </div>
              <p style={{ color: "#666" }}>Crafting your cover letter...</p>
              <div className="loading-dots"><span /><span /><span /></div>
            </div>
          )}

          {!loading && !content && (
            <div className="cover-letter-preview" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div className="empty-state">
                <Mail size={48} color="#999" />
                <h3 style={{ color: "#666" }}>Cover Letter Preview</h3>
                <p style={{ color: "#999" }}>Your generated cover letter will appear here.</p>
              </div>
            </div>
          )}

          {!loading && content && (
            <>
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                <button className="btn btn-secondary btn-sm" onClick={handleCopy}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                <button className="btn btn-secondary btn-sm" onClick={handleDownload}>
                  <Download size={14} /> Download .txt
                </button>
              </div>
              <div className="cover-letter-preview">
                {content.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
