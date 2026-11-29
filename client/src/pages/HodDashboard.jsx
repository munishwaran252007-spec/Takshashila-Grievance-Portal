import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit3,
  FolderClock,
  Inbox,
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
  priority: '',
  department: '',
};

const HodDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('all');
  const [complaints, setComplaints] = useState([]);
  const [overview, setOverview] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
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
  const [updating, setUpdating] = useState(false);
  const [banner, setBanner] = useState({ type: '', text: '' });

  const loadMetaAndStats = useCallback(async () => {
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
      if (statsRes.data.overview) {
        setOverview(statsRes.data.overview);
      }
    } catch {
      // Handled gracefully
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
      let list = data.complaints || [];
      if (activeTab === 'action-queue' && !filters.status) {
        list = list.filter((c) => c.status === 'Pending' || c.status === 'In Progress');
      }
      setComplaints(list);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err.response?.data?.message || 'Failed to load student complaints.',
      });
    } finally {
      setLoading(false);
    }
  }, [filters, activeTab]);

  useEffect(() => {
    loadMetaAndStats();
  }, [loadMetaAndStats]);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const handleUpdateComplaint = async (id, payload) => {
    setUpdating(true);
    setBanner({ type: '', text: '' });
    try {
      const { data } = await complaintAPI.updateByHOD(id, payload);
      setBanner({
        type: 'success',
        text: data.message || 'Complaint updated successfully.',
      });
      setSelectedComplaint(data.complaint);
      await Promise.all([loadComplaints(), loadMetaAndStats()]);
      return { success: true };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Failed to update complaint.',
      };
    } finally {
      setUpdating(false);
    }
  };

  const navItems = [
    { id: 'all', label: 'All Student Complaints', icon: LayoutDashboard },
    { id: 'action-queue', label: 'Pending & In Progress', icon: Inbox },
  ];

  return (
    <DashboardLayout
      title="HOD Grievance Management"
      subtitle={`Head of Department · ${user?.department}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <section className="welcome-banner">
        <div>
          <span className="welcome-banner__eyebrow">HOD Console · {user?.userId}</span>
          <h2 className="welcome-banner__heading">Welcome, {user?.name}</h2>
          <p className="welcome-banner__text">
            Monitor student grievances across the university, update resolution status, add
            official responses, and assign complaints to the appropriate department.
          </p>
        </div>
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

      <section className="stats-grid" aria-label="College complaint statistics">
        <StatCard
          icon={ClipboardList}
          label="Total Complaints"
          value={overview.total}
          accent="navy"
          helper="Across all departments"
        />
        <StatCard
          icon={Clock}
          label="Pending Review"
          value={overview.pending}
          accent="amber"
          helper="Needs initial HOD action"
        />
        <StatCard
          icon={FolderClock}
          label="In Progress"
          value={overview.inProgress}
          accent="blue"
          helper="Assigned & under resolution"
        />
        <StatCard
          icon={CheckCircle2}
          label="Resolved"
          value={overview.resolved}
          accent="green"
          helper={overview.rejected ? `${overview.rejected} rejected` : 'Closed grievances'}
        />
      </section>

      <section className="portal-card">
        <div className="portal-card__header">
          <div>
            <h3 className="portal-card__title">
              {activeTab === 'action-queue'
                ? 'Active Grievance Queue (Pending & In Progress)'
                : 'All Student Complaints'}
            </h3>
            <p className="portal-card__subtitle">
              Search, filter, inspect details, assign departments, and publish official responses.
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
                  <th>Action</th>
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
                        className="btn btn-primary btn-sm"
                        onClick={() => setSelectedComplaint(item)}
                      >
                        <Edit3 size={14} />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ComplaintDetailModal
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
        canEdit
        statuses={meta.statuses}
        departments={meta.departments}
        onUpdate={handleUpdateComplaint}
        updating={updating}
      />
    </DashboardLayout>
  );
};

export default HodDashboard;
