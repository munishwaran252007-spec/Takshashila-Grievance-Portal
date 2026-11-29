import { RotateCcw, Search } from 'lucide-react';

const ComplaintFilters = ({
  filters,
  onChange,
  onReset,
  categories = [],
  statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'],
  priorities = [],
  departments = [],
  showDepartmentFilter = false,
  showPriorityFilter = false,
  searchPlaceholder = 'Search by Complaint ID, title, or keyword...',
}) => {
  const handleField = (key) => (e) => {
    onChange({ ...filters, [key]: e.target.value });
  };

  return (
    <div className="filters-bar">
      <div className="filters-bar__search">
        <Search size={17} className="filters-bar__search-icon" aria-hidden="true" />
        <input
          type="search"
          value={filters.search}
          onChange={handleField('search')}
          placeholder={searchPlaceholder}
          aria-label="Search complaints"
          className="portal-input filters-bar__search-input"
        />
      </div>

      <div className="filters-bar__selects">
        <select
          value={filters.category}
          onChange={handleField('category')}
          aria-label="Filter by category"
          className="portal-select"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={handleField('status')}
          aria-label="Filter by status"
          className="portal-select"
        >
          <option value="">All Statuses</option>
          {statuses.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        {showPriorityFilter && (
          <select
            value={filters.priority}
            onChange={handleField('priority')}
            aria-label="Filter by priority"
            className="portal-select"
          >
            <option value="">All Priorities</option>
            {priorities.map((pri) => (
              <option key={pri} value={pri}>
                {pri}
              </option>
            ))}
          </select>
        )}

        {showDepartmentFilter && (
          <select
            value={filters.department}
            onChange={handleField('department')}
            aria-label="Filter by department"
            className="portal-select"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          onClick={onReset}
          className="btn btn-outline btn-sm"
          title="Clear all filters"
        >
          <RotateCcw size={15} />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
};

export default ComplaintFilters;
