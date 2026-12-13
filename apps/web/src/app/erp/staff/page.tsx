'use client';

import { ErpModuleView } from '@/components/erp/erp-module-view';

interface EmployeeRow {
  fullName: string;
  department: string;
  designation: string;
  salary: string;
}

export default function ErpStaffPage() {
  return (
    <ErpModuleView<EmployeeRow>
      title="Staff & HR Management"
      description="Manage employee profiles, departments, designations, and payroll."
      endpoint="/erp/staff"
      emptyMessage="No employees added yet"
      columns={[
        { key: 'fullName', header: 'Employee', render: (e) => <span className="font-semibold text-zinc-100">{e.fullName}</span> },
        { key: 'department', header: 'Department', render: (e) => e.department },
        { key: 'designation', header: 'Designation', render: (e) => e.designation },
        { key: 'salary', header: 'Salary', render: (e) => `₹${Number(e.salary).toLocaleString('en-IN')}` },
      ]}
    />
  );
}
