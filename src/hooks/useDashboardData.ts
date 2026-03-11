import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Notizen, NotizErstellen } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [notizen, setNotizen] = useState<Notizen[]>([]);
  const [notizErstellen, setNotizErstellen] = useState<NotizErstellen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [notizenData, notizErstellenData] = await Promise.all([
        LivingAppsService.getNotizen(),
        LivingAppsService.getNotizErstellen(),
      ]);
      setNotizen(notizenData);
      setNotizErstellen(notizErstellenData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load data'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  return { notizen, setNotizen, notizErstellen, setNotizErstellen, loading, error, fetchAll };
}