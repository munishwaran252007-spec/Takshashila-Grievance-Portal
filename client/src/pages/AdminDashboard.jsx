import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FolderClock,
  History,
  UserPlus,
  Users,
} from 'lucide-react';
import { formatDate, PriorityBadge, StatusBadge } from '../components/Badges';
import ComplaintDetailModal from '../components/ComplaintDetailModal';
import ComplaintFilters from '../components/ComplaintFilters';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { complaintAPI, userAPI } from '../services/api';

const DEFAULT_FILTERS = {
  search: '',
  category: '',
  status: '',
  priority: '',
  department: '',
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [complaints, setComplaints] = useState([]);
  const [statsData, setStatsData] = useState({
    overview: { total: 0, pending: 0, inProgress: 0, resolved: 0, rejected: 0 },
    byCategory: {},
    byPriority: {},
    byDepartment: {},
    hodActions: [],
  });
  const [meta, setMeta] = useState({
    categories: [],
    priorities: ['Low', 'Medium', 'High', 'Urgent'],
    statuses: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
    departments: [],
  });
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const [usersList, setUsersList] = useState([]);
  const [userForm, setUserForm] = useState({
    name: '',
    userId: '',
    password: '',
    role: 'Student',
    department: 'Computer Science & Engineering',
  });
  const [userNotice, setUserNotice] = useState({ type: '', text: '' });
  const [creatingUser, setCreatingUser] = useState(false);

  const loadAnalyticsAndMeta = useCallback(async () => {
    try {
      const [metaRes, statsRes] = await Promise.all([
        complaintAPI.getMeta(),
        complaintAPI.getStats(),
      ]);
      setMeta({
        categories: metaRes.data.categories || [],
        priorities: metaRes.data.priorities || ['Low', 'Medium', 'High', 'Urgent'],
        statuses: metaRes.data.statuses || ['Pending', 'In Progress', 'Resolved', 'Rejected'],
        departments: metaRes.data.departments || [],
      });
      setStatsData({
        overview: statsRes.data.overview || {
          total: 0,
          pending: 0,
          inProgress: 0,
          resolved: 0,
          rejected: 0,
        },
        byCategory: statsRes.data.byCategory || {},
        byPriority: statsRes.data.byPriority || {},
        byDepartment: statsRes.data.byDepartment || {},
        hodActions: statsRes.data.hodActions || [],
      });
    } catch {
      // Handled smoothly
    }
  }, []);

  const loadComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.department) params.department = filters.department;

      const { data } = await complaintAPI.getAllComplaints(params);
      setComplaints(data.complaints || []);
    } catch {
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const loadUsers = useCallback(async () => {
    try {
      const { data } = await userAPI.getAll();
      setUsersList(data.users || []);
    } catch {
      setUsersList([]);
    }
  }, []);

  useEffect(() => {
    loadAnalyticsAndMeta();
    loadUsers();
  }, [loadAnalyticsAndMeta, loadUsers]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const openComplaintById = async (complaintObjectId) => {
    try {
      const { data } = await complaintAPI.getById(complaintObjectId);
      setSelectedComplaint(data.complaint);
    } catch {
      // ignore
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserNotice({ type: '', text: '' });
    setCreatingUser(true);

    try {
      const { data } = await userAPI.create(userForm);
      setUserNotice({ type: 'success', text: data.message });
      setUserForm({
        name: '',
        userId: '',
        password: '',
        role: 'Student',
        department: meta.departments[0] || 'Computer Science & Engineering',
      });
      await loadUsers();
    } catch (err) {
      setUserNotice({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create user account.',
      });
    } finally {
      setCreatingUser(false);
    }
  };

  const { overview, byCategory, byDepartment, hodActions } = statsData;
  const maxCategoryCount = Math.max(1, ...Object.values(byCategory));

  const navItems = [
    { id: 'overview', label: 'Overview & Statistics', icon: BarChart3 },
    { id: 'complaints', label: 'All Complaints', icon: ClipboardList },
    { id: 'hod-actions', label: 'HOD Actions & History', icon: History },
    { id: 'users', label: 'University Users', icon: Users },
  ];

  return (
    <DashboardLayout
      title="Dean / Admin Oversight Portal"
      subtitle={`University Administration · ${user?.department}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <section className="welcome-banner">
        <div>
          <span className="welcome-banner__eyebrow">Dean / Admin Console · {user?.userId}</span>
          <h2 className="welcome-banner__heading">Welcome, {user?.name}</h2>
          <p className="welcome-banner__text">
            Track university-wide grievance analytics, inspect complaint histories, and monitor HOD
            actions across every department.
          </p>
        </div>
      </section>

      <section className="stats-grid" aria-label="University complaint statistics">
        <StatCard
          icon={ClipboardList}
          label="Total Complaints"
          value={overview.total}
          accent="navy"
          helper="All recorded grievances"
        />
        <StatCard
          icon={Clock}
          label="Pending Complaints"
          value={overview.pending}
          accent="amber"
          helper="Awaiting HOD action"
        />
        <StatCard
          icon={FolderClock}
          label="In-Progress Complaints"
          value={overview.inProgress}
          accent="blue"
          helper="Active investigations"
        />
        <StatCard
          icon={CheckCircle2}
          label="Resolved Complaints"
          value={overview.resolved}
          accent="green"
          helper={`${overview.rejected} rejected`}
        />
      </section>

      {activeTab === 'overview' && (
        <div className="admin-overview-grid">
          <section className="portal-card">
            <div className="portal-card__header">
              <div>
                <h3 className="portal-card__title">Complaints by Category</h3>
                <p className="portal-card__subtitle">Distribution across university areas</p>
              </div>
            </div>
            <div className="breakdown-list">
              {Object.entries(byCategory).map(([category, count]) => (
                <div key={category} className="breakdown-item">
                  <div className="breakdown-item__label-row">
                    <span>{category}</span>
                    <strong>{count}</strong>
                  </div>
                  <div className="breakdown-bar-track">
                    <div
                      className="breakdown-bar-fill"
                      style={{ width: `${Math.round((count / maxCategoryCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="portal-card">
            <div className="portal-card__header">
              <div>
                <h3 className="portal-card__title">Recent HOD Actions</h3>
                <p className="portal-card__subtitle">Latest status updates &amp; assignments</p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveTab('hod-actions')}
              >
                View All
              </button>
            </div>

            {hodActions.length === 0 ? (
              <div className="table-state-box">No HOD actions recorded yet.</div>
            ) : (
              <div className="activity-feed">
                {hodActions.slice(0, 6).map((act, idx) => (
                  <div key={`${act.complaintId}-${idx}`} className="activity-feed__item">
                    <div className="activity-feed__top">
                      <span className="mono-cell">{act.complaintId}</span>
                      <StatusBadge status={act.status} />
                    </div>
                    <p className="activity-feed__title">{act.complaintTitle}</p>
                    <p className="activity-feed__meta">
                      <Activity size={13} aria-hidden="true" />
                      <span>
                        {act.updatedByName} ({act.updatedByRole}) →{' '}
                        {act.assignedDepartment || 'Department'} · {formatDate(act.updatedAt, true)}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="portal-card admin-overview-grid__full">
            <div className="portal-card__header">
              <div>
                <h3 className="portal-card__title">Department Load Summary</h3>
                <p className="portal-card__subtitle">
                  Assigned complaints grouped by handling department
                </p>
              </div>
            </div>
            <div className="dept-chips-grid">
              {Object.entries(byDepartment).map(([dept, count]) => (
                <div key={dept} className="dept-stat-chip">
                  <span className="dept-stat-chip__name">{dept}</span>
                  <span className="dept-stat-chip__count">{count}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeTab === 'complaints' && (
        <section className="portal-card">
          <div className="portal-card__header">
            <div>
              <h3 className="portal-card__title">All University Complaints</h3>
              <p className="portal-card__subtitle">
                Complete oversight of every student grievance and its status history.
              </p>
            </div>
            <span className="count-pill">{complaints.length} complaints</span>
          </div>

          <ComplaintFilters
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            categories={meta.categories}
            statuses={meta.statuses}
            priorities={meta.priorities}
            departments={meta.departments}
            showPriorityFilter
            showDepartmentFilter
            searchPlaceholder="Search by Complaint ID, title, student name, or Student ID..."
          />

          {loading ? (
            <div className="table-state-box">Loading complaints...</div>
          ) : complaints.length === 0 ? (
            <div className="table-state-box">No complaints match your selected filters.</div>
          ) : (
            <div className="table-responsive">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>Complaint ID</th>
                    <th>Student</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Assigned Dept</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>History</th>
                  </tr>
                </thead>
                <tbody>
                  {complaints.map((item) => (
                    <tr key={item._id}>
                      <td className="mono-cell">{item.complaintId}</td>
                      <td>
                        <div className="student-cell-name">{item.studentName}</div>
                        <div className="student-cell-id">{item.studentId}</div>
                      </td>
                      <td className="title-cell">{item.title}</td>
                      <td>{item.category}</td>
                      <td>
                        <PriorityBadge priority={item.priority} />
                      </td>
                      <td>{item.assignedDepartment}</td>
                      <td>{formatDate(item.createdAt)}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setSelectedComplaint(item)}
                        >
                          <Eye size={14} />
                          <span>Details</span>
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

      {activeTab === 'hod-actions' && (
        <section className="portal-card">
          <div className="portal-card__header">
            <div>
              <h3 className="portal-card__title">HOD Actions &amp; Audit History</h3>
              <p className="portal-card__subtitle">
                Chronological monitor of every status update, assignment, and official remark made by
                HODs.
              </p>
            </div>
            <span className="count-pill">{hodActions.length} recorded actions</span>
          </div>

          {hodActions.length === 0 ? (
            <div className="table-state-box">No HOD actions have been recorded yet.</div>
          ) : (
            <div className="table-responsive">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>Date &amp; Time</th>
                    <th>Complaint ID</th>
                    <th>Complaint Title</th>
                    <th>Action By</th>
                    <th>Assigned Dept</th>
                    <th>New Status</th>
                    <th>Official Remark</th>
                    <th>Inspect</th>
                  </tr>
                </thead>
                <tbody>
                  {hodActions.map((act, idx) => (
                    <tr key={`${act.complaintId}-${idx}`}>
                      <td>{formatDate(act.updatedAt, true)}</td>
                      <td className="mono-cell">{act.complaintId}</td>
                      <td className="title-cell">{act.complaintTitle}</td>
                      <td>
                        <div className="student-cell-name">{act.updatedByName}</div>
                        <div className="student-cell-id">
                          {act.updatedByRole} · {act.updatedByUserId}
                        </div>
                      </td>
                      <td>{act.assignedDepartment || '—'}</td>
                      <td>
                        <StatusBadge status={act.status} />
                      </td>
                      <td className="response-preview-cell">{act.response || '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openComplaintById(act.complaintObjectId)}
                        >
                          <History size={14} />
                          <span>Full History</span>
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

      {activeTab === 'users' && (
        <div className="admin-users-grid">
          <section className="portal-card">
            <div className="portal-card__header">
              <div>
                <h3 className="portal-card__title">Add University Account</h3>
                <p className="portal-card__subtitle">
                  Provision new Student, HOD, or Dean / Admin accounts securely.
                </p>
              </div>
            </div>

            {userNotice.text && (
              <div
                className={`portal-alert ${
                  userNotice.type === 'error' ? 'portal-alert--error' : 'portal-alert--success'
                }`}
                role="status"
              >
                {userNotice.text}
              </div>
            )}

            <form className="complaint-form" onSubmit={handleCreateUser}>
              <div className="form-group">
                <label htmlFor="new-user-name" className="form-label">
                  Full Name
                </label>
                <input
                  id="new-user-name"
                  type="text"
                  className="portal-input"
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  placeholder="e.g., Ananya Sharma"
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="new-user-id" className="form-label">
                    User ID
                  </label>
                  <input
                    id="new-user-id"
                    type="text"
                    className="portal-input"
                    value={userForm.userId}
                    onChange={(e) => setUserForm({ ...userForm, userId: e.target.value })}
                    placeholder="e.g., STU2026004"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="new-user-password" className="form-label">
                    Initial Password
                  </label>
                  <input
                    id="new-user-password"
                    type="password"
                    className="portal-input"
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="new-user-role" className="form-label">
                    Role
                  </label>
                  <select
                    id="new-user-role"
                    className="portal-select"
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                  >
                    <option value="Student">Student</option>
                    <option value="HOD">HOD</option>
                    <option value="Dean / Admin">Dean / Admin</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="new-user-dept" className="form-label">
                    Department
                  </label>
                  <select
                    id="new-user-dept"
                    className="portal-select"
                    value={userForm.department}
                    onChange={(e) => setUserForm({ ...userForm, department: e.target.value })}
                  >
                    {(meta.departments.length > 0
                      ? meta.departments
                      : ['Computer Science & Engineering', 'General Administration']
                    ).map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={creatingUser}>
                  <UserPlus size={16} />
                  <span>{creatingUser ? 'Creating Account...' : 'Create User Account'}</span>
                </button>
              </div>
            </form>
          </section>

          <section className="portal-card">
            <div className="portal-card__header">
              <div>
                <h3 className="portal-card__title">Registered Portal Users</h3>
                <p className="portal-card__subtitle">Total accounts: {usersList.length}</p>
              </div>
            </div>

            <div className="table-responsive">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((u) => (
                    <tr key={u.id}>
                      <td className="mono-cell">{u.userId}</td>
                      <td>{u.name}</td>
                      <td>
                        <span className="portal-badge badge-neutral">{u.role}</span>
                      </td>
                      <td>{u.department}</td>
                      <td>{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <ComplaintDetailModal
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        canEdit={false}
      />
    </DashboardLayout>
  );
};

export default AdminDashboard;
