import React from "react";
import { ShimmerThumbnail, ShimmerTitle, ShimmerText } from "react-shimmer-effects";

const StatCardShimmer = () => (
  <div className="skeleton-card flex-1">
    <div className="skeleton-stat">
      <ShimmerThumbnail height={40} width={40} rounded />
      <ShimmerText line={2} gap={10} />
    </div>
  </div>
);

const DashboardShimmer = () => {
  return (
    <div>
      {/* Top stat cards */}
      <div className="skeleton-row">
        {Array.from({ length: 5 }).map((_, i) => (
          <StatCardShimmer key={i} />
        ))}
      </div>

      {/* Conversation Trend + Popular Queries */}
      <div className="skeleton-row">
        <div className="skeleton-card flex-2">
          <ShimmerTitle line={1} width="30%" />
          <ShimmerThumbnail height={220} rounded />
        </div>
        <div className="skeleton-card flex-1">
          <ShimmerTitle line={1} width="50%" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div className="skeleton-list-item" key={i}>
              <ShimmerText line={1} gap={12} />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom row */}
      <div className="skeleton-row">
        {Array.from({ length: 3 }).map((_, i) => (
          <div className="skeleton-card flex-1" key={i}>
            <ShimmerTitle line={1} width="40%" />
            <ShimmerThumbnail height={80} rounded />
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardShimmer;