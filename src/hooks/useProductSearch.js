import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

/**
 * @param {Object} params 
 * @returns {Object}
 */
export default function useProductSearch(params) {
    const [data, setData] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [refreshIndex, setRefreshIndex] = useState(0);
    const refetch = () => {
        setRefreshIndex((prev) => prev + 1);
    };

    useEffect(() => {
        const controller = new AbortController();
        let isCurrent = true;

        async function load() {
            setLoading(true);
            setError(null);

            const queryParams = { ...params };
            if (typeof queryParams.q === 'string') {
                queryParams.q = queryParams.q.trim();
            }

            try {
                const res = await api.get('/products', {
                    params: queryParams,
                    signal: controller.signal,
                });

                if (isCurrent && !controller.signal.aborted) {
                    setData(res.data?.data || []);
                    setTotal(res.data?.total || 0);
                }
            } catch (err) {
                if (axios.isCancel(err) || err.name === 'CanceledError' || controller.signal.aborted) {
                    return;
                }

                if (isCurrent) {
                    const message =
                        err.response?.data?.message || err.message || 'Lỗi máy chủ, vui lòng thử lại';
                    setError(message);
                }
            } finally {
                if (isCurrent && !controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        load();
        return () => {
            isCurrent = false;
            controller.abort();
        };
    }, [params.q, params.category, params.status, params.page, params.limit, refreshIndex]);

    return { data, total, loading, error, refetch };
}
