import { LedgerEntry } from '../types/skillswap';

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return `${formatShortDate(iso)}, ${formatTime(iso)}`;
}

export function formatTimeRange(startIso: string, endIso: string): string {
  return `${formatTime(startIso)} – ${formatTime(endIso)}`;
}

export function formatRelativeTimeUntil(startIso: string, nowMs: number = Date.now()): string {
  const diffMs = new Date(startIso).getTime() - nowMs;
  if (diffMs <= 0) {
    const pastMins = Math.floor(Math.abs(diffMs) / 60000);
    if (pastMins < 60) return `Started ${pastMins}m ago`;
    const pastHours = Math.floor(pastMins / 60);
    if (pastHours < 24) return `Started ${pastHours}h ago`;
    return `Started ${Math.floor(pastHours / 24)}d ago`;
  }
  const mins = Math.ceil(diffMs / 60000);
  if (mins < 60) return `Starts in ${mins}m`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours < 24) {
    return remMins > 0 ? `Starts in ${hours}h ${remMins}m` : `Starts in ${hours}h`;
  }
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Starts in 1 day' : `Starts in ${days} days`;
}

export function toLocalDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function exportLedgerToCsv(memberName: string, entries: LedgerEntry[]): void {
  const header = [
    'Transaction ID',
    'Date & Time',
    'Type',
    'Credit Amount',
    'Related Booking / Package',
    'Simulated Amount (INR)',
    'Status',
    'Description',
    'Updated Balance',
  ];

  const escapeCsv = (value: string | number): string => {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = entries.map((entry) => [
    entry.id,
    formatDateTime(entry.createdAt),
    entry.type,
    entry.amount > 0 ? `+${entry.amount}` : String(entry.amount),
    entry.packageName ? `${entry.packageName} (${entry.bookingId})` : entry.bookingId,
    entry.amountPaidInr !== undefined ? `₹${entry.amountPaidInr} (Demo)` : '—',
    entry.transactionStatus ?? 'Completed',
    entry.description,
    entry.balanceAfter,
  ]);

  const csvContent = [header, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = memberName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.setAttribute('download', `skillswap-ledger-${slug}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
