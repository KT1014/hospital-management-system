import { useCallback, useEffect, useState } from 'react';
import api, { errorText } from './api/client';

// Small helper for paginated list endpoints: { data, page, pages }
export function usePagedList(url, params) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const key = JSON.stringify(params);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(url, { params: { ...JSON.parse(key), page } });
      setItems(data.data);
      setPages(data.pages);
      setError('');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, [url, key, page]);

  useEffect(() => {
    load();
  }, [load]);

  // go back to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [key]);

  return { items, page, pages, setPage, loading, error, reload: load };
}
