"use client";

import { useEffect, useState } from "react";
import {
  Sparkles,
  FileText,
  Loader2,
  Download,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";

interface TailoredResume {
  id?: string;
  summary: string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  suggestions: string[];
  tailoredExperience: {
    company: string;
    title: string;
    bulletPoints: string[];
  }[];
  highlightedSkills: string[];
  error?: string;
}

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn: string;
  github: string;
  summary: string;
  education: { institution: string; degree: string; field: string; startDate: string; endDate: string; gpa: string }[];
  experience: { company: string; title: string; location: string; startDate: string; endDate: string; current: boolean; bulletPoints: string }[];
  skills: { name: string; category: string }[];
  projects: { name: string; description: string; technologies: string }[];
}

export default function ResumePage() {
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TailoredResume | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/profile").then((r) => r.json()).then(setProfile);
  }, []);

  const handleTailor = async () => {
    if (!jobDescription.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription, action: "tailor" }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data);
      }
    } catch {
      setError("Failed to generate resume. Please try again.");
    }
    setLoading(false);
  };

  const handleCopyResume = async () => {
    if (!result || !profile) return;

    const text = buildResumeText(profile, result);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result || !profile) return;
    const text = buildResumeText(profile, result);
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tailored-resume.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const buildResumeText = (p: ProfileData, r: TailoredResume) => {
    let text = `${p.firstName} ${p.lastName}\n`;
    text += [p.email, p.phone, p.location, p.linkedIn, p.github].filter(Boolean).join(" | ") + "\n\n";
    text += `PROFESSIONAL SUMMARY\n${r.summary}\n\n`;
    text += `EXPERIENCE\n`;
    r.tailoredExperience.forEach((exp) => {
      const orig = p.experience.find((e) => e.company === exp.company);
      text += `${exp.title} | ${exp.company}`;
      if (orig) text += ` | ${orig.startDate} - ${orig.current ? "Present" : orig.endDate}`;
      text += "\n";
      exp.bulletPoints.forEach((bp) => { text += `  • ${bp}\n`; });
      text += "\n";
    });
    if (p.education.length > 0) {
      text += `EDUCATION\n`;
      p.education.forEach((edu) => {
        text += `${edu.degree} in ${edu.field} | ${edu.institution} | ${edu.startDate} - ${edu.endDate}`;
        if (edu.gpa) text += ` | GPA: ${edu.gpa}`;
        text += "\n";
      });
      text += "\n";
    }
    text += `SKILLS\n${r.highlightedSkills.join(", ")}\n\n`;
    if (p.projects.length > 0) {
      text += `PROJECTS\n`;
      p.projects.forEach((proj) => {
        text += `${proj.name} — ${proj.technologies}\n${proj.description}\n\n`;
      });
    }
    return text;
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return "var(--accent-green)";
    if (score >= 60) return "var(--accent-orange)";
    return "var(--accent-red)";
  };

  return (
    <div>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
        Paste a job description below and AI will tailor your resume to match. Your profile data is used automatically.
      </p>

      <div className="resume-builder">
        {/* Left Panel - Input */}
        <div className="resume-input-panel">
          <div className="card" style={{ marginBottom: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Job Description</label>
              <textarea
                className="form-input form-textarea"
                placeholder="Paste the full job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={12}
                style={{ minHeight: "250px" }}
              />
            </div>
            <button
              className="btn btn-primary"
              onClick={handleTailor}
              disabled={loading || !jobDescription.trim()}
              style={{ marginTop: "1rem", width: "100%" }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                  AI is tailoring your resume...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Tailor My Resume
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="card" style={{ borderColor: "rgba(255,82,82,0.3)", background: "rgba(255,82,82,0.05)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--accent-red)" }}>
                <AlertCircle size={18} />
                <span style={{ fontSize: "0.85rem" }}>{error}</span>
              </div>
            </div>
          )}

          {result && (
            <>
              {/* Match Score */}
              <div className="match-score-container">
                <div className="match-score-ring">
                  <svg width="64" height="64" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="28" fill="none" stroke="var(--border-primary)" strokeWidth="4" />
                    <circle
                      cx="32" cy="32" r="28" fill="none"
                      stroke={scoreColor(result.matchScore)}
                      strokeWidth="4"
                      strokeDasharray={`${(result.matchScore / 100) * 176} 176`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="match-score-value" style={{ color: scoreColor(result.matchScore) }}>
                    {result.matchScore}%
                  </div>
                </div>
                <div className="match-score-info">
                  <h4>Match Score</h4>
                  <p>How well your profile matches this job</p>
                </div>
              </div>

              {/* Matched Skills */}
              <div className="card" style={{ marginBottom: "1rem" }}>
                <h4 style={{ fontSize: "0.9rem", marginBottom: "0.75rem" }}>✅ Matched Skills</h4>
                <div className="skills-container">
                  {result.matchedSkills.map((s, i) => (
                    <span className="badge badge-green" key={i}>{s}</span>
                  ))}
                </div>
                {result.missingSkills.length > 0 && (
                  <>
                    <h4 style={{ fontSize: "0.9rem", margin: "1rem 0 0.75rem" }}>⚠️ Skills to Highlight</h4>
                    <div className="skills-container">
                      {result.missingSkills.map((s, i) => (
                        <span className="badge badge-orange" key={i}>{s}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Suggestions */}
              {result.suggestions && result.suggestions.length > 0 && (
                <div className="card">
                  <h4 style={{ fontSize: "0.9rem", marginBottom: "0.75rem" }}>💡 AI Suggestions</h4>
                  <ul style={{ paddingLeft: "1.2rem", color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                    {result.suggestions.map((s, i) => (
                      <li key={i} style={{ marginBottom: "0.35rem" }}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Panel - Preview */}
        <div>
          {loading && (
            <div className="ai-processing" style={{ background: "white", borderRadius: "var(--radius-lg)", minHeight: "50vh" }}>
              <div className="ai-processing-icon" style={{ background: "rgba(108,92,231,0.2)" }}>
                <Sparkles size={28} color="#6c5ce7" />
              </div>
              <p style={{ color: "#666" }}>AI is analyzing the job description and tailoring your resume...</p>
              <div className="loading-dots" style={{ marginTop: "0.5rem" }}>
                <span /><span /><span />
              </div>
            </div>
          )}

          {!loading && !result && (
            <div className="resume-preview-panel" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div className="empty-state">
                <FileText size={48} color="#999" />
                <h3 style={{ color: "#666" }}>Resume Preview</h3>
                <p style={{ color: "#999" }}>Paste a job description and click &quot;Tailor My Resume&quot; to see your personalized resume here.</p>
              </div>
            </div>
          )}

          {!loading && result && profile && (
            <>
              <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
                <button className="btn btn-secondary btn-sm" onClick={handleCopyResume}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied!" : "Copy Resume"}
                </button>
                <button className="btn btn-secondary btn-sm" onClick={handleDownload}>
                  <Download size={14} /> Download .txt
                </button>
              </div>
              <div className="resume-preview-panel">
                <h1>{profile.firstName} {profile.lastName}</h1>
                <div className="resume-contact">
                  {profile.email && <span>{profile.email}</span>}
                  {profile.phone && <span>{profile.phone}</span>}
                  {profile.location && <span>{profile.location}</span>}
                  {profile.linkedIn && <span>LinkedIn</span>}
                  {profile.github && <span>GitHub</span>}
                </div>

                <div className="resume-section">
                  <div className="resume-section-title">Professional Summary</div>
                  <p style={{ fontSize: "0.82rem", color: "#333", lineHeight: 1.6 }}>{result.summary}</p>
                </div>

                <div className="resume-section">
                  <div className="resume-section-title">Experience</div>
                  {result.tailoredExperience.map((exp, i) => {
                    const orig = profile.experience.find((e) => e.company === exp.company);
                    return (
                      <div className="resume-entry" key={i}>
                        <div className="resume-entry-header">
                          <h3>{exp.title}</h3>
                          <span>
                            {orig ? `${orig.startDate} — ${orig.current ? "Present" : orig.endDate}` : ""}
                          </span>
                        </div>
                        <div className="resume-entry-sub">{exp.company}{orig?.location ? `, ${orig.location}` : ""}</div>
                        <ul>
                          {exp.bulletPoints.map((bp, j) => (
                            <li key={j}>{bp}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>

                {profile.education.length > 0 && (
                  <div className="resume-section">
                    <div className="resume-section-title">Education</div>
                    {profile.education.map((edu, i) => (
                      <div className="resume-entry" key={i}>
                        <div className="resume-entry-header">
                          <h3>{edu.degree} in {edu.field}</h3>
                          <span>{edu.startDate} — {edu.endDate}</span>
                        </div>
                        <div className="resume-entry-sub">
                          {edu.institution}
                          {edu.gpa && ` — GPA: ${edu.gpa}`}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="resume-section">
                  <div className="resume-section-title">Technical Skills</div>
                  <p style={{ fontSize: "0.82rem", color: "#333" }}>
                    {result.highlightedSkills.join(" • ")}
                  </p>
                </div>

                {profile.projects.length > 0 && (
                  <div className="resume-section">
                    <div className="resume-section-title">Projects</div>
                    {profile.projects.map((proj, i) => (
                      <div className="resume-entry" key={i}>
                        <div className="resume-entry-header">
                          <h3>{proj.name}</h3>
                          <span>{proj.technologies}</span>
                        </div>
                        <p style={{ fontSize: "0.8rem", color: "#444" }}>{proj.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
