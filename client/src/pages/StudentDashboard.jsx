import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FilePlus2,
  FolderClock,
  LayoutDashboard,
} from 'lucide-react';
import { formatDate, PriorityBadge, StatusBadge } from '../components/Badges';
import ComplaintDetailModal from '../components/ComplaintDetailModal';
import ComplaintFilters from '../components/ComplaintFilters';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { complaintAPI } from '../services/api';

const DEFAULT_FILTERS = {
  search: '',
  category: '',
  status: '',
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('complaints');
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, resolved: 0, rejected: 0 });
  const [meta, setMeta] = useState({
    categories: [],
    priorities: ['Low', 'Medium', 'High', 'Urgent'],
    statuses: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
  });
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const [formState, setFormState] = useState({
    title: '',
    category: '',
    priority: 'Medium',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const loadMetadata = useCallback(async () => {
    try {
      const { data } = await complaintAPI.getMeta();
      setMeta({
        categories: data.categories || [],
        priorities: data.priorities || ['Low', 'Medium', 'High', 'Urgent'],
        statuses: data.statuses || ['Pending', 'In Progress', 'Resolved', 'Rejected'],
      });
      setFormState((prev) => ({
        ...prev,
        category: prev.category || data.categories?.[0] || 'Academic',
      }));
    } catch {
      // Fallback handled by defaults
    }
  }, []);

  const loadMyComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;

      const { data } = await complaintAPI.getMyComplaints(params);
      setComplaints(data.complaints || []);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load your complaints.',
      });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadMetadata();
  }, [loadMetadata]);

  useEffect(() => {
    loadMyComplaints();
  }, [loadMyComplaints]);

  const handleCreateComplaint = async (e) => {
    e.preventDefault();
    setFormError('');
    setBanner({ type: '', text: '' });

    if (formState.title.trim().length < 5) {
      setFormError('Complaint title must be at least 5 characters.');
      return;
    }
    if (formState.description.trim().length < 10) {
      setFormError('Complaint description must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await complaintAPI.create({
        title: formState.title.trim(),
        category: formState.category,
        priority: formState.priority,
        description: formState.description.trim(),
      });

      setBanner({
        type: 'success',
        text: data.message || 'Complaint submitted successfully.',
      });
      setFormState({
        title: '',
        category: meta.categories[0] || 'Academic',
        priority: 'Medium',
        description: '',
      });
      setActiveTab('complaints');
      await loadMyComplaints();
    } catch (err) {
      setFormError(
        err.response?.data?.message || 'Could not submit complaint. Please check your entries.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const navItems = [
    { id: 'complaints', label: 'My Complaints', icon: LayoutDashboard },
    { id: 'submit', label: 'Submit Complaint', icon: FilePlus2 },
  ];

  return (
    <DashboardLayout
      title="Student Grievance Dashboard"
      subtitle={`Welcome back, ${user?.name} (${user?.department})`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <section className="welcome-banner">
        <div>
          <span className="welcome-banner__eyebrow">Student Portal · {user?.userId}</span>
          <h2 className="welcome-banner__heading">Welcome, {user?.name}</h2>
          <p className="welcome-banner__text">
            Submit grievances directly to university authorities and track every status update and
            official response in real time.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-accent"
          onClick={() => setActiveTab(activeTab === 'submit' ? 'complaints' : 'submit')}
        >
          <FilePlus2 size={18} />
          <span>
            {activeTab === 'submit' ? 'View My Complaints' : 'Submit New Complaint'}
          </span>
        </button>
      </section>

      {banner.text && (
        <div
          className={`portal-alert ${
            banner.type === 'error' ? 'portal-alert--error' : 'portal-alert--success'
          }`}
          role="status"
        >
          {banner.text}
        </div>
      )}

      <section className="stats-grid" aria-label="My complaint summary">
        <StatCard
          icon={ClipboardList}
          label="Total Submitted"
          value={stats.total}
          accent="navy"
          helper="All grievances filed by you"
        />
        <StatCard
          icon={Clock}
          label="Pending"
          value={stats.pending}
          accent="amber"
          helper="Awaiting initial review"
        />
        <StatCard
          icon={FolderClock}
          label="In Progress"
          value={stats.inProgress}
          accent="blue"
          helper="Currently under action"
        />
        <StatCard
          icon={CheckCircle2}
          label="Resolved"
          value={stats.resolved}
          accent="green"
          helper={stats.rejected ? `${stats.rejected} rejected` : 'Completed grievances'}
        />
      </section>

      {activeTab === 'submit' ? (
        <section className="portal-card">
          <div className="portal-card__header">
            <div>
              <h3 className="portal-card__title">Submit New Complaint</h3>
              <p className="portal-card__subtitle">
                Provide clear details so the concerned department can resolve your issue promptly.
              </p>
            </div>
            <span className="submission-date-chip">Submission Date: {todayFormatted}</span>
          </div>

          <form className="complaint-form" onSubmit={handleCreateComplaint} noValidate>
            {formError && (
              <div className="portal-alert portal-alert--error" role="alert">
                {formError}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="complaint-title" className="form-label">
                Complaint Title <span className="required-star">*</span>
              </label>
              <input
                id="complaint-title"
                type="text"
                className="portal-input"
                placeholder="e.g., Projector malfunction in Lecture Hall 204"
                value={formState.title}
                onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                maxLength={150}
                required
              />
            </div>

            <div className="form-grid-3">
              <div className="form-group">
                <label htmlFor="complaint-category" className="form-label">
                  Category <span className="required-star">*</span>
                </label>
                <select
                  id="complaint-category"
                  className="portal-select"
                  value={formState.category}
                  onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                  required
                >
                  {meta.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="complaint-priority" className="form-label">
                  Priority <span className="required-star">*</span>
                </label>
                <select
                  id="complaint-priority"
                  className="portal-select"
                  value={formState.priority}
                  onChange={(e) => setFormState({ ...formState, priority: e.target.value })}
                  required
                >
                  {meta.priorities.map((pri) => (
                    <option key={pri} value={pri}>
                      {pri}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="complaint-date" className="form-label">
                  Submission Date
                </label>
                <input
                  id="complaint-date"
                  type="text"
                  className="portal-input portal-input--readonly"
                  value={todayFormatted}
                  readOnly
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="complaint-description" className="form-label">
                Detailed Description <span className="required-star">*</span>
              </label>
              <textarea
                id="complaint-description"
                rows={5}
                className="portal-textarea"
                placeholder="Describe what happened, location, date/time, and any supporting details..."
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                maxLength={3000}
                required
              />
              <span className="form-helper">
                {formState.description.length} / 3000 characters
              </span>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setActiveTab('complaints')}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <FilePlus2 size={17} />
                <span>{submitting ? 'Submitting Complaint...' : 'Submit Complaint'}</span>
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="portal-card">
          <div className="portal-card__header">
            <div>
              <h3 className="portal-card__title">My Submitted Complaints &amp; Tracking</h3>
              <p className="portal-card__subtitle">
                Showing only complaints submitted under your Student ID ({user?.userId}).
              </p>
            </div>
          </div>

          <ComplaintFilters
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            categories={meta.categories}
            statuses={meta.statuses}
            searchPlaceholder="Search your complaints by ID, title, or keyword..."
          />

          {loading ? (
            <div className="table-state-box">Loading your complaints...</div>
          ) : complaints.length === 0 ? (
            <div className="table-state-box">
              <p>No complaints match your current view.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setActiveTab('submit')}
              >
                Submit Your First Complaint
              </button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>Complaint ID</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Submitted On</th>
                    <th>Status</th>
                    <th>Official Response</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((item) => (
                    <tr key={item._id}>
                      <td className="mono-cell">{item.complaintId}</td>
                      <td className="title-cell">{item.title}</td>
                      <td>{item.category}</td>
                      <td>
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td>{formatDate(item.createdAt)}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="response-preview-cell">
                        {item.response ? item.response : <span className="muted-text">Pending review</span>}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelectedComplaint(item)}
                        >
                          <Eye size={15} />
                          <span>Track</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <ComplaintDetailModal
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        canEdit={false}
      />
    </DashboardLayout>
  );
};

export default StudentDashboard;
