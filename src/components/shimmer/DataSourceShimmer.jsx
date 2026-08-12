import React from "react";
import { ShimmerThumbnail, ShimmerTitle, ShimmerText, ShimmerButton } from "react-shimmer-effects";

const TableRowShimmer = () => (
  <tr>
    <td><ShimmerThumbnail height={16} width={16} /></td>
    <td><ShimmerText line={1} width="60%" /></td>
    <td><ShimmerThumbnail height={20} width={50} rounded /></td>
    <td><ShimmerThumbnail height={20} width={80} rounded /></td>
    <td><ShimmerText line={1} width="70%" /></td>
    <td><ShimmerThumbnail height={28} width={28} rounded /></td>
  </tr>
);

const DataSourcePageShimmer = () => {
  return (
    <div>
      {/* Header */}
      <div className="skeleton-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <ShimmerTitle line={1} width={150} />
          <ShimmerText line={1} width={320} gap={8} />
        </div>
        <ShimmerButton size="md" />
      </div>

      {/* Table card */}
      <div className="skeleton-card flex-1">
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <ShimmerThumbnail height={32} width={100} rounded />
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th></th>
              <th><ShimmerText line={1} width={60} /></th>
              <th><ShimmerText line={1} width={60} /></th>
              <th><ShimmerText line={1} width={80} /></th>
              <th><ShimmerText line={1} width={90} /></th>
              <th><ShimmerText line={1} width={50} /></th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRowShimmer key={i} />
            ))}
          </tbody>
        </table>

        <ShimmerThumbnail height={32} width={60} rounded />
      </div>
    </div>
  );
};

export default DataSourcePageShimmer;