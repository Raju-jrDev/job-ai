import Link from "next/link";
import {
  FileText,
  Sparkles,
  ClipboardList,
  Zap,
  ArrowRight,
  BrainCircuit,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-logo">
          <BrainCircuit size={28} />
          JobFlow AI
        </div>
        <div className="landing-nav-actions">
          <Link href="/dashboard" className="btn btn-primary">
            Go to Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={14} />
            Powered by Google Gemini AI
          </div>
          <h1>
            Land Your Dream Job <span>10x Faster</span>
          </h1>
          <p className="hero-subtitle">
            Stop wasting hours on repetitive applications. JobFlow AI tailors
            your resume to every job, generates cover letters in seconds, and
            lets you autofill applications with one click.
          </p>
          <div className="hero-actions">
            <Link href="/dashboard" className="btn btn-primary btn-lg">
              Get Started <ArrowRight size={18} />
            </Link>
          </div>
          <div className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-value">AI-Powered</div>
              <div className="hero-stat-label">Resume Tailoring</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">1-Click</div>
              <div className="hero-stat-label">Autofill Details</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-value">ATS-Ready</div>
              <div className="hero-stat-label">Professional Format</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="section-header">
          <h2>Everything You Need to Apply Smarter</h2>
          <p>
            Save hours every week with AI that understands what recruiters are
            looking for.
          </p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon feature-icon-purple">
              <FileText size={24} />
            </div>
            <h3>AI Resume Tailor</h3>
            <p>
              Paste any job description and instantly get a resume customized for
              that role. AI rewrites your bullet points to match what the
              recruiter wants.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon feature-icon-blue">
              <Sparkles size={24} />
            </div>
            <h3>Cover Letter Generator</h3>
            <p>
              Generate professional, personalized cover letters in seconds. Choose
              your tone — professional, conversational, or enthusiastic.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon feature-icon-green">
              <ClipboardList size={24} />
            </div>
            <h3>Job Tracker</h3>
            <p>
              Track every application with a Kanban board. See where you stand
              at a glance — from applied to offer. Never lose track of a job
              again.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon feature-icon-orange">
              <Zap size={24} />
            </div>
            <h3>Quick Autofill</h3>
            <p>
              Copy any detail with one click — name, email, LinkedIn, GitHub,
              work history. Plus AI-generated answers for common application
              questions.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>Built with ❤️ by Sai — Powered by Google Gemini AI</p>
      </footer>
    </div>
  );
}
