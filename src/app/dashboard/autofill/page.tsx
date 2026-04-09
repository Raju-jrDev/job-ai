"use client";

import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Link2,
  ExternalLink,
  Globe,
  Copy,
  Check,
  Sparkles,
  Loader2,
  Briefcase,
  GraduationCap,
  MessageSquare,
} from "lucide-react";

interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn: string;
  github: string;
  portfolio: string;
  summary: string;
  experience: { company: string; title: string; startDate: string; endDate: string; current: boolean; bulletPoints: string }[];
  education: { institution: string; degree: string; field: string }[];
  skills: { name: string; category: string }[];
}

const COMMON_QUESTIONS = [
  "Why do you want to work at this company?",
  "What makes you a good fit for this role?",
  "Describe a challenging project you worked on.",
  "What are your greatest strengths?",
  "Where do you see yourself in 5 years?",
  "Why are you leaving your current position?",
  "What's your expected salary range?",
];

export default function AutofillPage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedField, setCopiedField] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [selectedQuestion, setSelectedQuestion] = useState("");
  const [customQuestion, setCustomQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => { setProfile(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const copyField = async (label: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(""), 2000);
  };

  const generateAnswer = async () => {
    const question = selectedQuestion || customQuestion;
    if (!question.trim()) return;
    setGenerating(true);
    setAiAnswer("");

    try {
      const res = await fetch("/api/autofill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, jobDescription }),
      });
      const data = await res.json();
      setAiAnswer(data.answer || data.error || "");
    } catch {
      setAiAnswer("Failed to generate answer.");
    }
    setGenerating(false);
  };

  const CopyBtn = ({ label, value }: { label: string; value: string }) => (
    <button
      className={`copy-btn ${copiedField === label ? "copied" : ""}`}
      onClick={() => copyField(label, value)}
      title={`Copy ${label}`}
    >
      {copiedField === label ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );

  if (loading || !profile) {
    return (
      <div className="ai-processing">
        <div className="loading-spinner" style={{ width: 40, height: 40 }} />
        <p>Loading your profile...</p>
      </div>
    );
  }

  const fullName = `${profile.firstName} ${profile.lastName}`.trim();

  return (
    <div>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
        One-click copy your details for filling out job applications. Use AI to generate answers to common questions.
      </p>

      {/* Copy All Button */}
      <div style={{ marginBottom: "1.5rem" }}>
        <button
          className="btn btn-primary"
          onClick={() => {
            const allInfo = [
              `Full Name: ${fullName}`,
              `Email: ${profile.email}`,
              `Phone: ${profile.phone}`,
              `Location: ${profile.location}`,
              `LinkedIn: ${profile.linkedIn}`,
              `GitHub: ${profile.github}`,
              `Portfolio: ${profile.portfolio}`,
            ].filter((line) => !line.endsWith(": ")).join("\n");
            copyField("all", allInfo);
          }}
        >
          {copiedField === "all" ? <Check size={16} /> : <Copy size={16} />}
          {copiedField === "all" ? "Copied All!" : "Copy All Personal Info"}
        </button>
      </div>

      <div className="autofill-grid">
        {/* Personal Details */}
        <div className="autofill-category">
          <div className="autofill-category-header">
            <User size={18} /> Personal Details
          </div>
          {fullName && (
            <div className="autofill-item">
              <div>
                <div className="autofill-item-label">Full Name</div>
                <div className="autofill-item-value">{fullName}</div>
              </div>
              <CopyBtn label="name" value={fullName} />
            </div>
          )}
          {profile.firstName && (
            <div className="autofill-item">
              <div>
                <div className="autofill-item-label">First Name</div>
                <div className="autofill-item-value">{profile.firstName}</div>
              </div>
              <CopyBtn label="firstName" value={profile.firstName} />
            </div>
          )}
          {profile.lastName && (
            <div className="autofill-item">
              <div>
                <div className="autofill-item-label">Last Name</div>
                <div className="autofill-item-value">{profile.lastName}</div>
              </div>
              <CopyBtn label="lastName" value={profile.lastName} />
            </div>
          )}
        </div>

        {/* Contact */}
        <div className="autofill-category">
          <div className="autofill-category-header">
            <Mail size={18} /> Contact Info
          </div>
          {profile.email && (
            <div className="autofill-item">
              <div>
                <div className="autofill-item-label">Email</div>
                <div className="autofill-item-value">{profile.email}</div>
              </div>
              <CopyBtn label="email" value={profile.email} />
            </div>
          )}
          {profile.phone && (
            <div className="autofill-item">
              <div>
                <div className="autofill-item-label">Phone</div>
                <div className="autofill-item-value">{profile.phone}</div>
              </div>
              <CopyBtn label="phone" value={profile.phone} />
            </div>
          )}
          {profile.location && (
            <div className="autofill-item">
              <div>
                <div className="autofill-item-label"><MapPin size={12} style={{ display: "inline" }} /> Location</div>
                <div className="autofill-item-value">{profile.location}</div>
              </div>
              <CopyBtn label="location" value={profile.location} />
            </div>
          )}
        </div>

        {/* Links */}
        <div className="autofill-category">
          <div className="autofill-category-header">
            <Globe size={18} /> Links & Profiles
          </div>
          {profile.linkedIn && (
            <div className="autofill-item">
              <div>
                <div className="autofill-item-label"><Link2 size={12} style={{ display: "inline" }} /> LinkedIn</div>
                <div className="autofill-item-value" style={{ fontSize: "0.8rem", wordBreak: "break-all" }}>{profile.linkedIn}</div>
              </div>
              <CopyBtn label="linkedin" value={profile.linkedIn} />
            </div>
          )}
          {profile.github && (
            <div className="autofill-item">
              <div>
                <div className="autofill-item-label"><ExternalLink size={12} style={{ display: "inline" }} /> GitHub</div>
                <div className="autofill-item-value" style={{ fontSize: "0.8rem", wordBreak: "break-all" }}>{profile.github}</div>
              </div>
              <CopyBtn label="github" value={profile.github} />
            </div>
          )}
          {profile.portfolio && (
            <div className="autofill-item">
              <div>
                <div className="autofill-item-label"><Globe size={12} style={{ display: "inline" }} /> Portfolio</div>
                <div className="autofill-item-value" style={{ fontSize: "0.8rem", wordBreak: "break-all" }}>{profile.portfolio}</div>
              </div>
              <CopyBtn label="portfolio" value={profile.portfolio} />
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="autofill-category">
          <div className="autofill-category-header">
            <Briefcase size={18} /> Professional Summary
          </div>
          <div className="autofill-item">
            <div style={{ flex: 1 }}>
              <div className="autofill-item-value" style={{ fontSize: "0.8rem", lineHeight: 1.5 }}>
                {profile.summary || "No summary added yet. Go to Profile to add one."}
              </div>
            </div>
            {profile.summary && <CopyBtn label="summary" value={profile.summary} />}
          </div>
        </div>

        {/* Education */}
        {profile.education && profile.education.length > 0 && (
          <div className="autofill-category">
            <div className="autofill-category-header">
              <GraduationCap size={18} /> Education
            </div>
            {profile.education.map((edu, i) => {
              const eduText = `${edu.degree} in ${edu.field}, ${edu.institution}`;
              return (
                <div className="autofill-item" key={i}>
                  <div>
                    <div className="autofill-item-label">{edu.degree}</div>
                    <div className="autofill-item-value" style={{ fontSize: "0.85rem" }}>
                      {edu.field} — {edu.institution}
                    </div>
                  </div>
                  <CopyBtn label={`edu-${i}`} value={eduText} />
                </div>
              );
            })}
          </div>
        )}

        {/* Skills */}
        {profile.skills && profile.skills.length > 0 && (
          <div className="autofill-category">
            <div className="autofill-category-header">
              <Sparkles size={18} /> Skills
            </div>
            <div className="autofill-item">
              <div style={{ flex: 1 }}>
                <div className="skills-container" style={{ padding: 0 }}>
                  {profile.skills.map((skill, i) => (
                    <span className="badge badge-primary" key={i}>{skill.name}</span>
                  ))}
                </div>
              </div>
              <CopyBtn
                label="skills"
                value={profile.skills.map((s) => s.name).join(", ")}
              />
            </div>
          </div>
        )}
      </div>

      {/* AI Question Answerer */}
      <div style={{ marginTop: "2rem" }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <MessageSquare size={20} /> AI Application Q&A
        </h2>
        <div className="card">
          <div className="form-group" style={{ marginBottom: "1rem" }}>
            <label className="form-label">Job Description (optional, for better context)</label>
            <textarea
              className="form-input form-textarea"
              placeholder="Paste a job description for more relevant answers..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-group" style={{ marginBottom: "1rem" }}>
            <label className="form-label">Common Questions</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {COMMON_QUESTIONS.map((q, i) => (
                <button
                  key={i}
                  className={`badge ${selectedQuestion === q ? "badge-primary" : ""}`}
                  style={{
                    cursor: "pointer",
                    background: selectedQuestion === q ? "rgba(108,92,231,0.15)" : "var(--bg-tertiary)",
                    border: `1px solid ${selectedQuestion === q ? "rgba(108,92,231,0.3)" : "var(--border-primary)"}`,
                    color: selectedQuestion === q ? "var(--accent-primary)" : "var(--text-secondary)",
                    padding: "0.35rem 0.75rem",
                  }}
                  onClick={() => { setSelectedQuestion(selectedQuestion === q ? "" : q); setCustomQuestion(""); }}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: "1rem" }}>
            <label className="form-label">Or type a custom question</label>
            <input
              className="form-input"
              placeholder="e.g., How do you handle tight deadlines?"
              value={customQuestion}
              onChange={(e) => { setCustomQuestion(e.target.value); setSelectedQuestion(""); }}
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={generateAnswer}
            disabled={generating || (!selectedQuestion && !customQuestion.trim())}
          >
            {generating ? (
              <>
                <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                Generating...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Generate Answer
              </>
            )}
          </button>

          {aiAnswer && (
            <div style={{ marginTop: "1rem", padding: "1rem", background: "var(--bg-tertiary)", borderRadius: "var(--radius-md)", position: "relative" }}>
              <p style={{ fontSize: "0.85rem", lineHeight: 1.7, color: "var(--text-primary)" }}>{aiAnswer}</p>
              <button
                className="copy-btn"
                style={{ position: "absolute", top: "0.5rem", right: "0.5rem" }}
                onClick={() => copyField("answer", aiAnswer)}
              >
                {copiedField === "answer" ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
