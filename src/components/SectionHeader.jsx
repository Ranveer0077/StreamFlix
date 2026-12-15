import React from 'react';
import { Link } from 'react-router-dom';

export default function SectionHeader({ title, viewAllUrl = null }) {
  return (
    <div className="section-header">
      <div className="section-title-wrap">
        <div className="section-title-bar"></div>
        <h2 className="section-title">{title}</h2>
      </div>
      {viewAllUrl && (
        <Link to={viewAllUrl} className="section-view-all">
          View All
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </Link>
      )}
    </div>
  );
}
