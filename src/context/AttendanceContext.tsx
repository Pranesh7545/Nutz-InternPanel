"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { format, differenceInSeconds } from "date-fns";

export type Session = {
  id: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  tasks: string | null;
};

interface AttendanceContextType {
  sessions: Session[];
  currentSession: Session | null;
  activeSeconds: number;
  leaves: any[];
  loading: boolean;
  checkIn: () => Promise<void>;
  checkOut: (tasks: string) => Promise<void>;
  getTodayTotal: () => { hours: number; minutes: number; seconds: number; totalSeconds: number };
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

export function AttendanceProvider({ children }: { children: ReactNode }) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [activeSeconds, setActiveSeconds] = useState(0);
  const [loading, setLoading] = useState(true);

  // Initial fetch from backend
  useEffect(() => {
    async function fetchData() {
      try {
        const [attRes, leafRes] = await Promise.all([
          fetch("/api/attendance"),
          fetch("/api/intern/leave")
        ]);
        
        if (attRes.ok) {
          const data = await attRes.json();
          setSessions(data);
          const active = data.find((s: Session) => !s.checkOut);
          if (active) setCurrentSession(active);
        }
        
        if (leafRes.ok) {
          const leafData = await leafRes.json();
          setLeaves(leafData);
        }
      } catch (err) {
        console.error("Failed to fetch attendance/leave data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (currentSession && !currentSession.checkOut) {
      interval = setInterval(() => {
        const diff = differenceInSeconds(new Date(), new Date(currentSession.checkIn));
        setActiveSeconds(diff);
      }, 1000);
    } else {
      setActiveSeconds(0);
    }
    return () => clearInterval(interval);
  }, [currentSession]);

  const checkIn = async () => {
    try {
      const res = await fetch("/api/attendance/check-in", { method: "POST" });
      if (res.ok) {
        const newSession = await res.json();
        setSessions(prev => [newSession, ...prev]);
        setCurrentSession(newSession);
      }
    } catch (err) {
      console.error("Failed to check in", err);
    }
  };

  const checkOut = async (tasks: string) => {
    if (!currentSession) return;
    try {
      const res = await fetch("/api/attendance/check-out", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks })
      });
      if (res.ok) {
        const updatedSession = await res.json();
        setSessions(prev => prev.map(s =>
          s.id === updatedSession.id ? updatedSession : s
        ));
        setCurrentSession(null);
      }
    } catch (err) {
      console.error("Failed to check out", err);
    }
  };

  const getTodayTotal = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    const todaySessions = sessions.filter(s => s.date === today);
    let totalSeconds = 0;

    todaySessions.forEach(s => {
      if (s.checkOut) {
        totalSeconds += differenceInSeconds(new Date(s.checkOut), new Date(s.checkIn));
      } else if (s.id === currentSession?.id) {
        totalSeconds += activeSeconds;
      }
    });

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { hours, minutes, seconds, totalSeconds };
  };

  return (
    <AttendanceContext.Provider value={{
      sessions,
      leaves,
      currentSession,
      activeSeconds,
      loading,
      checkIn,
      checkOut,
      getTodayTotal
    }}>
      {children}
    </AttendanceContext.Provider>
  );
}

export function useAttendance() {
  const context = useContext(AttendanceContext);
  if (context === undefined) {
    throw new Error("useAttendance must be used within an AttendanceProvider");
  }
  return context;
}
