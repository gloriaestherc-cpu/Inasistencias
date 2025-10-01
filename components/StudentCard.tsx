import React from 'react';
import type { Student, Absence } from '../types';
import { PlusCircleIcon, CalendarIcon, PencilIcon } from './icons';

interface StudentCardProps {
  student: Student;
  absences: Absence[];
  onRegisterAbsence: (student: Student) => void;
  onEditStudent: (student: Student) => void;
}

const StudentCard: React.FC<StudentCardProps> = ({ student, absences, onRegisterAbsence, onEditStudent }) => {
  const totalAbsences = absences.length;

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-1 transition-all duration-300 group">
      <div className="p-6 relative">
        <div className="absolute top-4 right-4">
            <button
                onClick={() => onEditStudent(student)}
                className="p-2 rounded-full bg-slate-100 text-slate-500 hover:bg-sky-100 hover:text-sky-600 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200"
                aria-label={`Edit ${student.name}`}
            >
                <PencilIcon className="w-5 h-5" />
            </button>
        </div>
        <div className="flex items-center space-x-4">
          <img className="w-20 h-20 rounded-full object-cover" src={student.avatarUrl} alt={student.name} />
          <div className="flex-1">
            <h3 className="text-xl font-bold text-slate-800">{student.name}</h3>
            <p className="text-sm text-slate-500">Grade {student.grade}</p>
            <p className="text-sm font-semibold mt-1 text-sky-600">Total Absences: {totalAbsences}</p>
          </div>
        </div>
        <div className="mt-4">
          <button
            onClick={() => onRegisterAbsence(student)}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 text-sm font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-colors"
          >
            <PlusCircleIcon className="w-5 h-5" />
            <span>Register Absence</span>
          </button>
        </div>
      </div>
      {absences.length > 0 && (
         <div className="border-t border-slate-200 px-6 py-4 bg-slate-50">
            <h4 className="text-xs font-bold uppercase text-slate-500 mb-3">Recent Absences</h4>
            <ul className="space-y-2 max-h-32 overflow-y-auto">
              {absences.slice(0, 3).map(absence => (
                  <li key={absence.id} className="flex items-start text-sm text-slate-700">
                    <CalendarIcon className="w-4 h-4 mr-2 mt-0.5 text-slate-400 flex-shrink-0" />
                    <div>
                        <strong>{new Date(absence.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}:</strong>
                        <span className="text-slate-600 ml-1">{absence.reason}</span>
                    </div>
                  </li>
              ))}
            </ul>
        </div>
      )}
    </div>
  );
};

export default StudentCard;