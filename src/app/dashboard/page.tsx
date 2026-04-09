"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FileText,
  Mail,
  ClipboardList,
  Zap,
  User,
  TrendingUp,
  Plus,
} from "lucide-react";

interface Stats {
  resumes: number;
  coverLetters: number;
  applications: number;
  profileComplete: boolean;
}

export default function DashboardHome() {
  const [stats, setStats] = useState<Stats>({
    resumes: 0,
    coverLetters: 0,
    applications: 0,
    profileComplete: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="dashboard-welcome">
        <h1>Welcome back! 👋</h1>
        <p>Here&apos;s your job search overview. Let&apos;s land that dream role.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div
            className="stat-icon"
            style={{ background: "rgba(108,92,231,0.15)", color: "#6c5ce7" }}
          >
            <FileText size={22} />
          </div>
          <div className="stat-info">
            <h3>{loading ? "—" : stats.resumes}</h3>
            <p>Tailored Resumes</p>
          </div>
        </div>
        <div className="stat-card">
          <div
            className="stat-icon"
            style={{ background: "rgba(0,210,255,0.15)", color: "#00d2ff" }}
          >
            <Mail size={22} />
          </div>
          <div className="stat-info">
            <h3>{loading ? "—" : stats.coverLetters}</h3>
            <p>Cover Letters</p>
          </div>
        </div>
        <div className="stat-card">
          <div
            className="stat-icon"
            style={{ background: "rgba(0,230,118,0.15)", color: "#00e676" }}
          >
            <ClipboardList size={22} />
          </div>
          <div className="stat-info">
            <h3>{loading ? "—" : stats.applications}</h3>
            <p>Applications</p>
          </div>
        </div>
        <div className="stat-card">
          <div
            className="stat-icon"
            style={{
              background: stats.profileComplete
                ? "rgba(0,230,118,0.15)"
                : "rgba(255,145,0,0.15)",
              color: stats.profileComplete ? "#00e676" : "#ff9100",
            }}
          >
            <User size={22} />
          </div>
          <div className="stat-info">
            <h3>{loading ? "—" : stats.profileComplete ? "✓" : "!"}</h3>
            <p>Profile {stats.profileComplete ? "Complete" : "Incomplete"}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <h2 style={{ fontSize: "1.2rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <TrendingUp size={20} /> Quick Actions
      </h2>
      <div className="quick-actions">
        {!stats.profileComplete && (
          <Link href="/dashboard/profile" className="quick-action-card">
            <div
              className="feature-icon feature-icon-orange"
              style={{ width: 40, height: 40 }}
            >
              <User size={20} />
            </div>
            <h3>Complete Your Profile</h3>
            <p>Add your details so AI can tailor resumes for you.</p>
          </Link>
        )}
        <Link href="/dashboard/resume" className="quick-action-card">
          <div
            className="feature-icon feature-icon-purple"
            style={{ width: 40, height: 40 }}
          >
            <FileText size={20} />
          </div>
          <h3>Tailor a Resume</h3>
          <p>Paste a job description and get a customized resume instantly.</p>
        </Link>
        <Link href="/dashboard/cover-letter" className="quick-action-card">
          <div
            className="feature-icon feature-icon-blue"
            style={{ width: 40, height: 40 }}
          >
            <Mail size={20} />
          </div>
          <h3>Generate Cover Letter</h3>
          <p>Create a personalized cover letter for any job posting.</p>
        </Link>
        <Link href="/dashboard/tracker" className="quick-action-card">
          <div
            className="feature-icon feature-icon-green"
            style={{ width: 40, height: 40 }}
          >
            <Plus size={20} />
          </div>
          <h3>Track an Application</h3>
          <p>Add a new job application to your tracker board.</p>
        </Link>
        <Link href="/dashboard/autofill" className="quick-action-card">
          <div
            className="feature-icon feature-icon-orange"
            style={{ width: 40, height: 40 }}
          >
            <Zap size={20} />
          </div>
          <h3>Quick Copy Details</h3>
          <p>One-click copy your info for filling out applications.</p>
        </Link>
      </div>
    </div>
  );
}
