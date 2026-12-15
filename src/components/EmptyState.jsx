import React from 'react';
import { Link } from 'react-router-dom';

export default function EmptyState({ title, subtitle, icon, actionText, actionUrl, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        {icon || (
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="8" y1="12" x2="16" y2="12"></line>
          </svg>
        )}
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{subtitle}</p>
      {actionText && (
        actionUrl ? (
          <Link to={actionUrl} className="btn btn-primary">{actionText}</Link>
        ) : onAction ? (
          <button className="btn btn-primary" onClick={onAction}>{actionText}</button>
        ) : null
      )}
    </div>
  );
}
