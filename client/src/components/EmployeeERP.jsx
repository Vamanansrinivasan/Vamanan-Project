import React, { useState } from 'react';

export default function EmployeeERP({
  employees,
  attendance,
  onAddEmployee,
  onMarkAttendance
}) {
  const [newEmp, setNewEmp] = useState({ name: '', role: '', baseSalary: '' });

  const addEmployee = async () => {
    if (!newEmp.name || !newEmp.role || !newEmp.baseSalary) return alert('Fill all fields');
    const created = await onAddEmployee({
      name: newEmp.name,
      role: newEmp.role,
      baseSalary: Number(newEmp.baseSalary)
    });
    if (created) {
      setNewEmp({ name: '', role: '', baseSalary: '' });
    }
  };

  return (
    <div className="main-content">
      <div className="header">
        <h1 className="header-title">Employee ERP &amp; Payroll</h1>
        <p className="header-subtitle">
          Manage staff, attendance, and dynamic salary calculation with live WhatsApp alerts
        </p>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Add New Employee</div>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={newEmp.name}
              onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })}
              placeholder="e.g. Alice Cook"
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Role</label>
              <input
                type="text"
                value={newEmp.role}
                onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value })}
                placeholder="e.g. Cashier"
              />
            </div>
            <div className="form-group">
              <label>Base Monthly Salary (₹)</label>
              <input
                type="number"
                value={newEmp.baseSalary}
                onChange={(e) => setNewEmp({ ...newEmp, baseSalary: e.target.value })}
                placeholder="15000"
              />
            </div>
          </div>
          <button className="btn-primary" onClick={addEmployee}>
            <i className="fa-solid fa-user-plus"></i> Add Employee &amp; Alert WhatsApp
          </button>
        </div>

        <div className="card">
          <div className="card-title">Today&apos;s Attendance</div>
          <div className="stock-list">
            {employees.map((emp) => {
              const empRecord = attendance[emp.id] || { status: 'none', overtimeHours: 0 };
              return (
                <div className="stock-item" key={emp.id}>
                  <div className="stock-details">
                    <h4>{emp.name}</h4>
                    <p>{emp.role}</p>
                  </div>
                  <div className="attendance-controls">
                    <button
                      className={`attendance-btn ${
                        empRecord.status === 'present' ? 'active-present' : ''
                      }`}
                      onClick={() =>
                        onMarkAttendance(emp.id, 'present', empRecord.overtimeHours || 0)
                      }
                    >
                      Present
                    </button>
                    <button
                      className={`attendance-btn ${
                        empRecord.status === 'absent' ? 'active-absent' : ''
                      }`}
                      onClick={() => onMarkAttendance(emp.id, 'absent', 0)}
                    >
                      Absent
                    </button>

                    <input
                      type="number"
                      placeholder="OT Hrs"
                      className="overtime-input form-group"
                      style={{ marginBottom: 0 }}
                      value={empRecord.overtimeHours || ''}
                      disabled={empRecord.status === 'absent'}
                      onChange={(e) => {
                        if (empRecord.status !== 'absent') {
                          const status = empRecord.status === 'none' ? 'present' : empRecord.status;
                          onMarkAttendance(emp.id, status, Number(e.target.value) || 0);
                        }
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Dynamic Payroll Calculation (Current Month)</div>
        <table className="table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Base Salary</th>
              <th>Daily Wage</th>
              <th>Current Adjustments</th>
              <th>Calculated Pay</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => {
              const dailyWage = emp.baseSalary / 30;
              const hourlyRate = dailyWage / 8;
              const overtimeRate = hourlyRate * 1.5;

              const record = attendance[emp.id] || { status: 'present', overtimeHours: 0 };

              const absentPenalty = record.status === 'absent' ? dailyWage : 0;
              const overtimeBonus = record.overtimeHours * overtimeRate;
              const finalPay = emp.baseSalary - absentPenalty + overtimeBonus;

              return (
                <tr key={emp.id}>
                  <td>
                    <strong>{emp.name}</strong>
                    <br />
                    <span style={{ fontSize: '12px', color: 'var(--text-light)' }}>{emp.role}</span>
                  </td>
                  <td>₹{emp.baseSalary.toFixed(2)}</td>
                  <td>₹{dailyWage.toFixed(2)}</td>
                  <td>
                    {record.status === 'absent' && (
                      <span style={{ color: 'var(--danger)', display: 'block' }}>
                        - ₹{absentPenalty.toFixed(2)} (1 Day Absent)
                      </span>
                    )}
                    {record.overtimeHours > 0 && (
                      <span style={{ color: 'var(--success)', display: 'block' }}>
                        + ₹{overtimeBonus.toFixed(2)} ({record.overtimeHours}hrs OT)
                      </span>
                    )}
                    {record.status !== 'absent' && record.overtimeHours === 0 && (
                      <span style={{ color: 'var(--text-light)' }}>Standard</span>
                    )}
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--primary-blue)' }}>
                    ₹{finalPay.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
