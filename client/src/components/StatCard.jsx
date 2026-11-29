const StatCard = ({ icon: Icon, label, value, accent = 'navy', helper }) => {
  return (
    <div className={`stat-card stat-card--${accent}`}>
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {Icon && (
          <span className="stat-card__icon" aria-hidden="true">
            <Icon size={20} />
          </span>
        )}
      </div>
      <div className="stat-card__value">{value}</div>
      {helper && <div className="stat-card__helper">{helper}</div>}
    </div>
  );
};

export default StatCard;
