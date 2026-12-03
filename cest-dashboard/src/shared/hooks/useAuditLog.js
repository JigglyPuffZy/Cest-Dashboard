import { useState, useEffect, useCallback } from 'react';
import { auditService } from '../services/auditService';
import { db } from '../services/supabaseClient';

const MAX_LOGS = 100;

export const useAuditLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);
      const dbLogs = await db.getAuditLogs(MAX_LOGS);
      setLogs(dbLogs || []);
    } catch (error) {
      console.warn('Audit logs unavailable:', error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    return auditService.subscribe((newLog) => {
      setLogs((prevLogs) => [newLog, ...prevLogs].slice(0, MAX_LOGS));
    });
  }, []);

  const refreshLogs = useCallback(async () => {
    await loadLogs();
  }, [loadLogs]);

  const getUnreadCount = useCallback(() => {
    return logs.filter((log) => !log.is_read).length;
  }, [logs]);

  return {
    logs,
    loading,
    refreshLogs,
    getUnreadCount,
  };
};
