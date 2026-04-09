"use client";

import { useEffect, useState } from "react";
import {
  User,
  GraduationCap,
  Briefcase,
  Code,
  FolderOpen,
  Save,
  Plus,
  Trash2,
  X,
  Loader2,
} from "lucide-react";

interface Education {
  institution: string;
  degree: string;
  field: string;
  gpa: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface Experience {
  company: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bulletPoints: string[];
}

interface Skill {
  name: string;
  category: string;
  proficiency: number;
}

interface Project {
  name: string;
  description: string;
  technologies: string;
  link: string;
  github: string;
}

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
  education: Education[];
  experience: Experience[];
  skills: Skill[];
  projects: Project[];
}

const emptyEducation: Education = {
  institution: "", degree: "", field: "", gpa: "",
  startDate: "", endDate: "", description: "",
};

const emptyExperience: Experience = {
  company: "", title: "", location: "",
  startDate: "", endDate: "", current: false, bulletPoints: [""],
};

const emptyProject: Project = {
  name: "", description: "", technologies: "", link: "", github: "",
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData>({
    firstName: "", lastName: "", email: "", phone: "", location: "",
    linkedIn: "", github: "", portfolio: "", summary: "",
    education: [], experience: [], skills: [], projects: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState("personal");
  const [newSkill, setNewSkill] = useState("");
  const [newSkillCategory, setNewSkillCategory] = useState("technical");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        setProfile({
          ...data,
          experience: (data.experience || []).map((exp: Record<string, unknown>) => ({
            ...exp,
            bulletPoints: typeof exp.bulletPoints === "string"
              ? (() => { try { return JSON.parse(exp.bulletPoints as string); } catch { return [exp.bulletPoints]; } })()
              : exp.bulletPoints || [""],
          })),
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (e) {
      console.error(e);
    }
    setSaving(false);
  };

  const updateField = (field: keyof ProfileData, value: unknown) => {
    setProfile((p) => ({ ...p, [field]: value }));
  };

  const addEducation = () =>
    updateField("education", [...profile.education, { ...emptyEducation }]);
  const removeEducation = (i: number) =>
    updateField("education", profile.education.filter((_, idx) => idx !== i));

  const addExperience = () =>
    updateField("experience", [...profile.experience, { ...emptyExperience }]);
  const removeExperience = (i: number) =>
    updateField("experience", profile.experience.filter((_, idx) => idx !== i));

  const addProject = () =>
    updateField("projects", [...profile.projects, { ...emptyProject }]);
  const removeProject = (i: number) =>
    updateField("projects", profile.projects.filter((_, idx) => idx !== i));

  const addSkill = () => {
    if (!newSkill.trim()) return;
    updateField("skills", [
      ...profile.skills,
      { name: newSkill.trim(), category: newSkillCategory, proficiency: 3 },
    ]);
    setNewSkill("");
  };

  const removeSkill = (i: number) =>
    updateField("skills", profile.skills.filter((_, idx) => idx !== i));

  const tabs = [
    { id: "personal", label: "Personal Info", icon: User },
    { id: "education", label: "Education", icon: GraduationCap },
    { id: "experience", label: "Experience", icon: Briefcase },
    { id: "skills", label: "Skills", icon: Code },
    { id: "projects", label: "Projects", icon: FolderOpen },
  ];

  if (loading) {
    return (
      <div className="ai-processing">
        <div className="loading-spinner" style={{ width: 40, height: 40 }} />
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Fill in your details once — AI will use them to tailor every resume & cover letter.
        </p>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 size={16} className="loading-spinner" /> : <Save size={16} />}
          {saving ? "Saving..." : saved ? "Saved!" : "Save Profile"}
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="tab-nav">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <Icon size={15} />
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Personal Info */}
      {activeTab === "personal" && (
        <div className="card">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" placeholder="John" value={profile.firstName} onChange={(e) => updateField("firstName", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" placeholder="Doe" value={profile.lastName} onChange={(e) => updateField("lastName", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="john@example.com" value={profile.email} onChange={(e) => updateField("email", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" placeholder="+1 (555) 123-4567" value={profile.phone} onChange={(e) => updateField("phone", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-input" placeholder="San Francisco, CA" value={profile.location} onChange={(e) => updateField("location", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">LinkedIn URL</label>
              <input className="form-input" placeholder="https://linkedin.com/in/johndoe" value={profile.linkedIn} onChange={(e) => updateField("linkedIn", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">GitHub URL</label>
              <input className="form-input" placeholder="https://github.com/johndoe" value={profile.github} onChange={(e) => updateField("github", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Portfolio URL</label>
              <input className="form-input" placeholder="https://johndoe.dev" value={profile.portfolio} onChange={(e) => updateField("portfolio", e.target.value)} />
            </div>
            <div className="form-group form-grid-full">
              <label className="form-label">Professional Summary</label>
              <textarea className="form-input form-textarea" placeholder="Write a brief professional summary about yourself..." value={profile.summary} onChange={(e) => updateField("summary", e.target.value)} rows={4} />
            </div>
          </div>
        </div>
      )}

      {/* Education */}
      {activeTab === "education" && (
        <div>
          {profile.education.map((edu, i) => (
            <div className="profile-item" key={i}>
              <div className="profile-item-header">
                <h4>Education #{i + 1}</h4>
                <button className="btn btn-ghost btn-sm" onClick={() => removeEducation(i)}>
                  <Trash2 size={14} /> Remove
                </button>
              </div>
              <div className="form-grid" style={{ marginTop: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Institution</label>
                  <input className="form-input" placeholder="MIT" value={edu.institution} onChange={(e) => {
                    const updated = [...profile.education]; updated[i] = { ...edu, institution: e.target.value }; updateField("education", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Degree</label>
                  <input className="form-input" placeholder="B.S." value={edu.degree} onChange={(e) => {
                    const updated = [...profile.education]; updated[i] = { ...edu, degree: e.target.value }; updateField("education", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Field of Study</label>
                  <input className="form-input" placeholder="Computer Science" value={edu.field} onChange={(e) => {
                    const updated = [...profile.education]; updated[i] = { ...edu, field: e.target.value }; updateField("education", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">GPA (optional)</label>
                  <input className="form-input" placeholder="3.8" value={edu.gpa} onChange={(e) => {
                    const updated = [...profile.education]; updated[i] = { ...edu, gpa: e.target.value }; updateField("education", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input className="form-input" type="month" value={edu.startDate} onChange={(e) => {
                    const updated = [...profile.education]; updated[i] = { ...edu, startDate: e.target.value }; updateField("education", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input className="form-input" type="month" value={edu.endDate} onChange={(e) => {
                    const updated = [...profile.education]; updated[i] = { ...edu, endDate: e.target.value }; updateField("education", updated);
                  }} />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary" onClick={addEducation}>
            <Plus size={16} /> Add Education
          </button>
        </div>
      )}

      {/* Experience */}
      {activeTab === "experience" && (
        <div>
          {profile.experience.map((exp, i) => (
            <div className="profile-item" key={i}>
              <div className="profile-item-header">
                <h4>Experience #{i + 1}</h4>
                <button className="btn btn-ghost btn-sm" onClick={() => removeExperience(i)}>
                  <Trash2 size={14} /> Remove
                </button>
              </div>
              <div className="form-grid" style={{ marginTop: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input className="form-input" placeholder="Google" value={exp.company} onChange={(e) => {
                    const updated = [...profile.experience]; updated[i] = { ...exp, company: e.target.value }; updateField("experience", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Job Title</label>
                  <input className="form-input" placeholder="Software Engineer" value={exp.title} onChange={(e) => {
                    const updated = [...profile.experience]; updated[i] = { ...exp, title: e.target.value }; updateField("experience", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input className="form-input" placeholder="Mountain View, CA" value={exp.location} onChange={(e) => {
                    const updated = [...profile.experience]; updated[i] = { ...exp, location: e.target.value }; updateField("experience", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <input type="checkbox" checked={exp.current} onChange={(e) => {
                      const updated = [...profile.experience]; updated[i] = { ...exp, current: e.target.checked, endDate: e.target.checked ? "" : exp.endDate }; updateField("experience", updated);
                    }} style={{ accentColor: "var(--accent-primary)" }} />
                    Currently working here
                  </label>
                </div>
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input className="form-input" type="month" value={exp.startDate} onChange={(e) => {
                    const updated = [...profile.experience]; updated[i] = { ...exp, startDate: e.target.value }; updateField("experience", updated);
                  }} />
                </div>
                {!exp.current && (
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input className="form-input" type="month" value={exp.endDate} onChange={(e) => {
                      const updated = [...profile.experience]; updated[i] = { ...exp, endDate: e.target.value }; updateField("experience", updated);
                    }} />
                  </div>
                )}
                <div className="form-group form-grid-full">
                  <label className="form-label">Bullet Points (one per line)</label>
                  <textarea
                    className="form-input form-textarea"
                    placeholder={"• Led a team of 5 engineers to deliver a new product feature\n• Improved API response time by 40% through caching optimization\n• Implemented CI/CD pipeline reducing deployment time by 60%"}
                    value={(exp.bulletPoints || []).join("\n")}
                    onChange={(e) => {
                      const updated = [...profile.experience];
                      updated[i] = { ...exp, bulletPoints: e.target.value.split("\n") };
                      updateField("experience", updated);
                    }}
                    rows={5}
                  />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary" onClick={addExperience}>
            <Plus size={16} /> Add Experience
          </button>
        </div>
      )}

      {/* Skills */}
      {activeTab === "skills" && (
        <div className="card">
          <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
            <input className="form-input" style={{ flex: 1, minWidth: "200px" }} placeholder="Type a skill (e.g. React, Python, AWS)" value={newSkill} onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") addSkill(); }} />
            <select className="dropdown-select" style={{ width: "auto", minWidth: "140px" }} value={newSkillCategory} onChange={(e) => setNewSkillCategory(e.target.value)}>
              <option value="technical">Technical</option>
              <option value="soft">Soft Skill</option>
              <option value="tool">Tool</option>
              <option value="certification">Certification</option>
            </select>
            <button className="btn btn-primary" onClick={addSkill}>
              <Plus size={16} /> Add
            </button>
          </div>
          <div className="skills-container">
            {profile.skills.map((skill, i) => (
              <div className="skill-tag" key={i}>
                <span style={{ fontSize: "0.7rem", opacity: 0.7 }}>{skill.category}</span>
                {skill.name}
                <button onClick={() => removeSkill(i)}>
                  <X size={12} />
                </button>
              </div>
            ))}
            {profile.skills.length === 0 && (
              <p style={{ color: "var(--text-tertiary)", fontSize: "0.85rem" }}>
                No skills added yet. Type a skill above and press Enter or click Add.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Projects */}
      {activeTab === "projects" && (
        <div>
          {profile.projects.map((proj, i) => (
            <div className="profile-item" key={i}>
              <div className="profile-item-header">
                <h4>Project #{i + 1}</h4>
                <button className="btn btn-ghost btn-sm" onClick={() => removeProject(i)}>
                  <Trash2 size={14} /> Remove
                </button>
              </div>
              <div className="form-grid" style={{ marginTop: "0.75rem" }}>
                <div className="form-group">
                  <label className="form-label">Project Name</label>
                  <input className="form-input" placeholder="E-Commerce Platform" value={proj.name} onChange={(e) => {
                    const updated = [...profile.projects]; updated[i] = { ...proj, name: e.target.value }; updateField("projects", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Technologies</label>
                  <input className="form-input" placeholder="React, Node.js, PostgreSQL" value={proj.technologies} onChange={(e) => {
                    const updated = [...profile.projects]; updated[i] = { ...proj, technologies: e.target.value }; updateField("projects", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">Live Link</label>
                  <input className="form-input" placeholder="https://myproject.com" value={proj.link} onChange={(e) => {
                    const updated = [...profile.projects]; updated[i] = { ...proj, link: e.target.value }; updateField("projects", updated);
                  }} />
                </div>
                <div className="form-group">
                  <label className="form-label">GitHub Link</label>
                  <input className="form-input" placeholder="https://github.com/user/project" value={proj.github} onChange={(e) => {
                    const updated = [...profile.projects]; updated[i] = { ...proj, github: e.target.value }; updateField("projects", updated);
                  }} />
                </div>
                <div className="form-group form-grid-full">
                  <label className="form-label">Description</label>
                  <textarea className="form-input form-textarea" placeholder="Brief description of the project and your role..." value={proj.description} onChange={(e) => {
                    const updated = [...profile.projects]; updated[i] = { ...proj, description: e.target.value }; updateField("projects", updated);
                  }} rows={3} />
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary" onClick={addProject}>
            <Plus size={16} /> Add Project
          </button>
        </div>
      )}
    </div>
  );
}
