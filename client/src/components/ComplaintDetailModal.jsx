import { useEffect, useState } from 'react';
import { Building2, Calendar, Clock, FileText, ShieldCheck, User, X } from 'lucide-react';
import { formatDate, PriorityBadge, StatusBadge } from './Badges';

const ComplaintDetailModal = ({
  complaint,
  onClose,
  canEdit = false,
  statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'],
  departments = [],
  onUpdate,
  updating = false,
}) => {
  const [status, setStatus] = useState(complaint?.status || 'Pending');
  const [assignedDepartment, setAssignedDepartment] = useState(
    complaint?.assignedDepartment || ''
  );
  const [response, setResponse] = useState(complaint?.response || '');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (complaint) {
      setStatus(complaint.status);
      setAssignedDepartment(complaint.assignedDepartment || '');
      setResponse(complaint.response || '');
      setFormError('');
    }
  }, [complaint]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!complaint) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (
      (status === 'Resolved' || status === 'Rejected') &&
      (!response || response.trim().length < 3)
    ) {
      setFormError(`Please enter an official response before setting status to ${status}.`);
      return;
    }

    const result = await onUpdate(complaint._id, {
      status,
      assignedDepartment,
      response: response.trim(),
    });

    if (result && !result.success && result.message) {
      setFormError(result.message);
    }
  };

  const historyList = Array.isArray(complaint.statusHistory)
    ? [...complaint.statusHistory].reverse()
    : [];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="complaint-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <span className="modal-complaint-id">{complaint.complaintId}</span>
            <h2 id="complaint-modal-title" className="modal-title">
              {complaint.title}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close complaint details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-badges-row">
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
            <span className="portal-badge badge-neutral">{complaint.category}</span>
          </div>

          <div className="detail-meta-grid">
            <div className="detail-meta-item">
              <User size={16} aria-hidden="true" />
              <div>
                <span className="detail-meta-label">Student</span>
                <span className="detail-meta-value">
                  {complaint.studentName} ({complaint.studentId})
                </span>
              </div>
            </div>
            <div className="detail-meta-item">
              <Building2 size={16} aria-hidden="true" />
              <div>
                <span className="detail-meta-label">Student Dept / Assigned Dept</span>
                <span className="detail-meta-value">
                  {complaint.studentDepartment} → <strong>{complaint.assignedDepartment}</strong>
                </span>
              </div>
            </div>
            <div className="detail-meta-item">
              <Calendar size={16} aria-hidden="true" />
              <div>
                <span className="detail-meta-label">Submitted On</span>
                <span className="detail-meta-value">{formatDate(complaint.createdAt, true)}</span>
              </div>
            </div>
            <div className="detail-meta-item">
              <Clock size={16} aria-hidden="true" />
              <div>
                <span className="detail-meta-label">Last Updated</span>
                <span className="detail-meta-value">{formatDate(complaint.updatedAt, true)}</span>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3 className="detail-section__heading">
              <FileText size={16} aria-hidden="true" />
              <span>Complaint Description</span>
            </h3>
            <p className="detail-description">{complaint.description}</p>
          </div>

          <div className="detail-section">
            <h3 className="detail-section__heading">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Official University Response</span>
            </h3>
            <div className="detail-response-box">
              {complaint.response
                ? complaint.response
                : 'No official response has been added yet. Your complaint is in the review queue.'}
            </div>
          </div>

          {canEdit && (
            <form className="hod-action-form" onSubmit={handleSubmit}>
              <h3 className="detail-section__heading">Update Complaint &amp; Take Action</h3>

              {formError && (
                <div className="portal-alert portal-alert--error" role="alert">
                  {formError}
                </div>
              )}

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="hod-status" className="form-label">
                    Complaint Status
                  </label>
                  <select
                    id="hod-status"
                    className="portal-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    {statuses.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="hod-department" className="form-label">
                    Assign to Department
                  </label>
                  <select
                    id="hod-department"
                    className="portal-select"
                    value={assignedDepartment}
                    onChange={(e) => setAssignedDepartment(e.target.value)}
                  >
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="hod-response" className="form-label">
                  Official Response / Remarks
                </label>
                <textarea
                  id="hod-response"
                  rows={3}
                  className="portal-textarea"
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  placeholder="Provide official resolution details, action taken, or instructions for the student..."
                />
              </div>

              <div className="hod-action-form__footer">
                <button type="button" className="btn btn-outline" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={updating}>
                  {updating ? 'Saving Update...' : 'Save Status & Response'}
                </button>
              </div>
            </form>
          )}

          <div className="detail-section">
            <h3 className="detail-section__heading">Status Update History</h3>
            {historyList.length === 0 ? (
              <p className="muted-text">No status updates recorded yet.</p>
            ) : (
              <ol className="history-timeline">
                {historyList.map((entry, idx) => (
                  <li key={entry._id || idx} className="history-timeline__item">
                    <div className="history-timeline__dot" />
                    <div className="history-timeline__content">
                      <div className="history-timeline__top">
                        <StatusBadge status={entry.status} />
                        <span className="history-timeline__date">
                          {formatDate(entry.updatedAt, true)}
                        </span>
                      </div>
                      <p className="history-timeline__actor">
                        Updated by <strong>{entry.updatedByName}</strong> ({entry.updatedByRole} ·{' '}
                        {entry.updatedByUserId})
                        {entry.assignedDepartment ? ` · Dept: ${entry.assignedDepartment}` : ''}
                      </p>
                      {entry.response && (
                        <p className="history-timeline__remark">{entry.response}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetailModal;
