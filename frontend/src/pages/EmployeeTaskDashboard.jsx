import { useState } from 'react';
import EmployeeTaskTable from './EmployeeTaskTable';

const teams = ['Development', 'Digital Marketing', 'Interns'];

export default function EmployeeTaskDashboard() {
  const [selectedTeam, setSelectedTeam] = useState(null);

  return (
    <div className="mt-10">
      <h2 className="text-2xl font-bold text-[rgb(14,150,135)] mb-6">Employee Task Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        {teams.map(team => (
          <div
            key={team}
            className={`p-6 rounded-xl shadow cursor-pointer border-2 text-center transition hover:shadow-lg
              ${selectedTeam === team ? 'border-[rgb(14,150,135)] bg-[rgb(240,255,252)]' : 'border-gray-300'}
            `}
            onClick={() => setSelectedTeam(team)}
          >
            <h3 className="text-lg font-semibold text-[rgb(14,150,135)]">{team}</h3>
          </div>
        ))}
      </div>

      {selectedTeam && (
        <EmployeeTaskTable team={selectedTeam} />
      )}
    </div>
  );
}
