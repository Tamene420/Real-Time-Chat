import React from 'react';

interface OnlineStatusProps {
  status: 'online' | 'away' | 'offline';
  className?: string;
}

export function OnlineStatus({ status, className = '' }: OnlineStatusProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'away':
        return 'bg-yellow-500';
      case 'offline':
        return 'bg-gray-400';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <div
      className={`w-3 h-3 rounded-full border-2 border-white ${getStatusColor()} ${className}`}
    >
      {status === 'online' && (
        <div className="w-full h-full rounded-full animate-pulse bg-green-400"></div>
      )}
    </div>
  );
}