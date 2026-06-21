import { createContext, useContext, useState, useCallback } from 'react';
import { propertiesApi } from '@/api/properties';

const PropertyContext = createContext(null);

export function PropertyProvider({ children }) {
  const [properties, setProperties] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    perPage: 12,
  });
  const [filters, setFilters] = useState({
    area: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    furnished: '',
    water: '',
    wifi: '',
    parking: '',
  });

  const fetchProperties = useCallback(
    async (params = {}) => {
      setLoading(true);
      try {
        const data = await propertiesApi.list({ ...filters, ...params });
        setProperties(data.data);
        setPagination({
          page: data.current_page,
          total: data.total,
          perPage: data.per_page,
        });
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  const fetchFeatured = useCallback(async () => {
    const data = await propertiesApi.featured();
    setFeatured(data);
  }, []);

  const updateFilters = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const clearFilters = () => {
    setFilters({
      area: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      furnished: '',
      water: '',
      wifi: '',
      parking: '',
    });
  };

  return (
    <PropertyContext.Provider
      value={{
        properties,
        featured,
        loading,
        pagination,
        filters,
        fetchProperties,
        fetchFeatured,
        updateFilters,
        clearFilters,
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
}

export const usePropertyContext = () => {
  const ctx = useContext(PropertyContext);
  if (!ctx)
    throw new Error('usePropertyContext must be used inside PropertyProvider');
  return ctx;
};
