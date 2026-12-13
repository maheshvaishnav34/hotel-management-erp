'use client';

import { ErpModuleView } from '@/components/erp/erp-module-view';

interface TaskRow {
  priority: string;
  assignedTo: string | null;
  status: string;
  room: { roomNumber: string };
}

export default function ErpHousekeepingPage() {
  return (
    <ErpModuleView<TaskRow>
      title="Housekeeping & Maintenance"
      description="Manage room cleaning schedules, staff assignments, and inspections."
      endpoint="/erp/housekeeping"
      emptyMessage="No housekeeping tasks"
      columns={[
        { key: 'room', header: 'Room #', render: (t) => <span className="font-mono font-bold text-lime-400">{t.room?.roomNumber ?? '-'}</span> },
        { key: 'assignedTo', header: 'Staff', render: (t) => t.assignedTo ?? 'Unassigned' },
        { key: 'priority', header: 'Priority', render: (t) => t.priority },
        { key: 'status', header: 'Status', render: (t) => t.status },
      ]}
    />
  );
}
