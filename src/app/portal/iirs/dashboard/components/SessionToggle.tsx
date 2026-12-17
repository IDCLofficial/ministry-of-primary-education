"use client"

import { useExamSession } from '../../context/examSessionContext';
import { BsCalendar3 } from 'react-icons/bs';

export default function SessionToggle() {
  const { sessions, selectedExamYear, setSelectedExamYear, isLoading } = useExamSession();

  if (isLoading || sessions.length === 0) {
    return (
      <div className="h-10 w-40 bg-gray-200 rounded-lg animate-pulse" />
    );
  }

  return (
    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm">
      <BsCalendar3 className="text-gray-500" size={16} />
      <select
        value={selectedExamYear ?? ''}
        onChange={(event) => setSelectedExamYear(Number(event.target.value))}
        className="bg-transparent text-sm font-medium text-gray-800 focus:outline-none cursor-pointer"
      >
        {sessions.map((session) => (
          <option key={session.examYear} value={session.examYear}>
            {session.examYear} Session
          </option>
        ))}
      </select>
    </div>
  );
}
