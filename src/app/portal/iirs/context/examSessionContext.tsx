"use client"

import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from '../providers/AuthProvider';
import { getSessions, ExamYearSession } from '@/lib/iirs/dataInteraction';

interface ExamSessionContextType {
  sessions: ExamYearSession[];
  selectedExamYear: number | null;
  setSelectedExamYear: (year: number) => void;
  /** The full session record for `selectedExamYear`, once sessions have loaded. */
  selectedSession: ExamYearSession | null;
  isLoading: boolean;
}

const ExamSessionContext = createContext<ExamSessionContextType | undefined>(undefined);

export function ExamSessionProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  const [sessions, setSessions] = useState<ExamYearSession[]>([]);
  const [selectedExamYear, setSelectedExamYear] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function load(tokenKey: string) {
      try {
        setIsLoading(true);
        const result = await getSessions(tokenKey);
        if (cancelled) return;
        setSessions(result.sessions || []);
        // Dashboard renders for the currently active session on load, not
        // whatever happens to sort first.
        setSelectedExamYear(result.activeExamYear);
      } catch (error) {
        console.error('Failed to fetch IIRS sessions:', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load(token);

    return () => {
      cancelled = true;
    };
  }, [token]);

  const selectedSession =
    sessions.find((session) => session.examYear === selectedExamYear) || null;

  return (
    <ExamSessionContext.Provider
      value={{ sessions, selectedExamYear, setSelectedExamYear, selectedSession, isLoading }}
    >
      {children}
    </ExamSessionContext.Provider>
  );
}

export function useExamSession() {
  const context = useContext(ExamSessionContext);
  if (context === undefined) {
    throw new Error('useExamSession must be used within an ExamSessionProvider');
  }
  return context;
}
