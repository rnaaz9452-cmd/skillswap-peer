export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} • ${formatTime(iso)}`;
}

export function exportTransactionsToCsv(
  rows: Array<{
    id: string;
    memberId: string;
    type: string;
    amount: number;
    timestamp: string;
    sessionId: string;
    description: string;
  }>,
  memberName: string
): void {
  const header = ['Transaction ID', 'Member ID', 'Type', 'Credit Amount', 'Date & Time', 'Related Session ID', 'Description'];
  const csvRows = [
    header.join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.memberId,
        r.type,
        r.amount,
        `"${formatDateTime(r.timestamp)}"`,
        r.sessionId,
        `"${r.description.replace(/"/g, '""')}"`,
      ].join(',')
    ),
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `skillswap-ledger-${memberName.toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
