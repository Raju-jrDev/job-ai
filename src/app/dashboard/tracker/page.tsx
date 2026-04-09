"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  ExternalLink,
  X,
  Loader2,
  Bookmark,
  Send,
  Phone,
  Users,
  Trophy,
  XCircle,
} from "lucide-react";

interface Application {
  id: string;
  company: string;
  role: string;
  status: string;
  jobUrl: string;
  jobDescription: string;
  notes: string;
  appliedDate: string;
  createdAt: string;
}

const STATUSES = [
  { id: "saved", label: "Saved", icon: Bookmark, color: "var(--text-secondary)" },
  { id: "applied", label: "Applied", icon: Send, color: "var(--accent-secondary)" },
  { id: "phone_screen", label: "Phone Screen", icon: Phone, color: "var(--accent-primary)" },
  { id: "interview", label: "Interview", icon: Users, color: "var(--accent-orange)" },
  { id: "offer", label: "Offer", icon: Trophy, color: "var(--accent-green)" },
  { id: "rejected", label: "Rejected", icon: XCircle, color: "var(--accent-red)" },
];

export default function TrackerPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ company: "", role: "", jobUrl: "", jobDescription: "", notes: "", status: "saved" });
  const [saving, setSaving] = useState(false);

  const fetchApps = () => {
    fetch("/api/applications")
      .then((r) => r.json())
      .then((data) => { setApplications(data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchApps(); }, []);

  const handleAdd = async () => {
    if (!form.company.trim() || !form.role.trim()) return;
    setSaving(true);
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setForm({ company: "", role: "", jobUrl: "", jobDescription: "", notes: "", status: "saved" });
      setShowModal(false);
      fetchApps();
    }
    setSaving(false);
  };

  const handleStatusChange = async (id: string, status: string) => {
    await fetch("/api/applications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    setApplications((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/applications?id=${id}`, { method: "DELETE" });
    setApplications((prev) => prev.filter((a) => a.id !== id));
  };

  if (loading) {
    return (
      <div className="ai-processing">
        <div className="loading-spinner" style={{ width: 40, height: 40 }} />
        <p>Loading applications...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Track your job applications across different stages. Drag cards or use the dropdown to update status.
        </p>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Add Application
        </button>
      </div>

      {/* Kanban Board */}
      <div className="kanban-board">
        {STATUSES.map((status) => {
          const StatusIcon = status.icon;
          const cards = applications.filter((a) => a.status === status.id);
          return (
            <div className="kanban-column" key={status.id}>
              <div className="kanban-column-header">
                <div className="kanban-column-title" style={{ color: status.color }}>
                  <StatusIcon size={16} />
                  {status.label}
                </div>
                <div className="kanban-count">{cards.length}</div>
              </div>
              <div className="kanban-column-body">
                {cards.map((app) => (
                  <div className="kanban-card" key={app.id}>
                    <h4>{app.role}</h4>
                    <p>{app.company}</p>
                    <div className="kanban-card-footer">
                      <div className="kanban-card-date">
                        {app.appliedDate || new Date(app.createdAt).toLocaleDateString()}
                      </div>
                      <div style={{ display: "flex", gap: "4px" }}>
                        {app.jobUrl && (
                          <a href={app.jobUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" style={{ padding: "2px" }}>
                            <ExternalLink size={12} />
                          </a>
                        )}
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          style={{
                            background: "var(--bg-tertiary)", border: "1px solid var(--border-primary)",
                            borderRadius: "4px", color: "var(--text-secondary)", fontSize: "0.65rem",
                            padding: "2px 4px", cursor: "pointer",
                          }}
                        >
                          {STATUSES.map((s) => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ))}
                        </select>
                        <button className="btn btn-ghost" style={{ padding: "2px", color: "var(--accent-red)" }} onClick={() => handleDelete(app.id)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    {app.notes && (
                      <p style={{ fontSize: "0.7rem", color: "var(--text-tertiary)", marginTop: "0.25rem", fontStyle: "italic" }}>
                        {app.notes}
                      </p>
                    )}
                  </div>
                ))}
                {cards.length === 0 && (
                  <p style={{ color: "var(--text-tertiary)", fontSize: "0.75rem", textAlign: "center", padding: "1rem" }}>
                    No applications
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Application</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Company *</label>
                  <input className="form-input" placeholder="Google" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Role *</label>
                  <input className="form-input" placeholder="Software Engineer" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
                </div>
                <div className="form-group form-grid-full">
                  <label className="form-label">Job URL</label>
                  <input className="form-input" placeholder="https://careers.google.com/..." value={form.jobUrl} onChange={(e) => setForm({ ...form, jobUrl: e.target.value })} />
                </div>
                <div className="form-group form-grid-full">
                  <label className="form-label">Status</label>
                  <select className="dropdown-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group form-grid-full">
                  <label className="form-label">Notes</label>
                  <textarea className="form-input form-textarea" placeholder="Any notes about this application..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd} disabled={saving || !form.company.trim() || !form.role.trim()}>
                {saving ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : <Plus size={16} />}
                Add Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
