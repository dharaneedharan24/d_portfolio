import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';

export function usePortfolioData() {
  const [data, setData] = useState({
    profile: null,
    skills: [],
    projects: [],
    certificates: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPortfolio = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const bundle = await apiRequest('/api/portfolio');
      setData({
        profile: bundle.profile || null,
        skills: bundle.skills || [],
        projects: bundle.projects || [],
        certificates: bundle.certificates || [],
      });
    } catch (err) {
      setError(err.message || 'Unable to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPortfolio();
  }, [fetchPortfolio]);

  return { ...data, loading, error, refetch: fetchPortfolio };
}
