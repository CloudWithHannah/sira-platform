import React from 'react';

export default function StatusIndicator({ status }) {
  const statusConfig = {
    running: { color: '#0EA5E9', label: 'Running' },
    complete: { color: '#10B981', label: 'Complete' },
    failed: { color: '#EF4444', label: 'Failed' },
    pending: { color: '#F59E0B', label: 'Pending' },
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <div className="flex items-center">
      <div
        className="w-2 h-2 rounded-full mr-2"
        style={{ backgroundColor: config.color }}
      />
      <span className="text-sm text-[#94A3B8]">{config.label}</span>
    </div>
  );
}
