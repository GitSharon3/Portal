import React, { useState, useEffect } from 'react';
import { apiService, Property, Favourite } from 'services/api';
import PropertyCard from 'components/PropertyCard';
import './DashboardPage.css';

const DashboardPage: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [favourites, setFavourites] = useState<Favourite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'favourites'>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchData();
  }, [page]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [propertiesData, favouritesData] = await Promise.all([
        apiService.getProperties(page),
        apiService.getFavourites(),
      ]);
      
      setProperties(propertiesData.results);
      setTotalPages(Math.ceil(propertiesData.count / 10));
      setFavourites(Array.isArray(favouritesData) ? favouritesData : (favouritesData as any).results || []);
    } catch (err: any) {
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavourite = async (propertyId: number, isFavourite: boolean) => {
    try {
      if (isFavourite) {
        await apiService.removeFavourite(propertyId);
        setFavourites(prev => prev.filter(f => f.property.id !== propertyId));
      } else {
        const newFavourite = await apiService.addFavourite(propertyId);
        setFavourites(prev => [...prev, newFavourite]);
      }
      
      // Update properties list to reflect new favourite status
      setProperties(prev => 
        prev.map(p => 
          p.id === propertyId ? { ...p, is_favourite: !isFavourite } : p
        )
      );
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update favourite');
    }
  };

  const favouritePropertyIds = new Set(favourites.map(f => f.property.id));
  
  const displayedProperties = activeTab === 'all' 
    ? properties 
    : properties.filter(p => favouritePropertyIds.has(p.id));

  if (loading && properties.length === 0) {
    return (
      <div className="dashboard-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Properties</h1>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'all' ? 'active' : ''}
            onClick={() => setActiveTab('all')}
          >
            All Properties
          </button>
          <button 
            className={activeTab === 'favourites' ? 'active' : ''}
            onClick={() => setActiveTab('favourites')}
          >
            My Favourites ({favourites.length})
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="properties-grid">
        {displayedProperties.length === 0 ? (
          <div className="empty-state">
            {activeTab === 'favourites' 
              ? "You haven't added any favourites yet."
              : "No properties available."
            }
          </div>
        ) : (
          displayedProperties.map(property => (
            <PropertyCard
              key={property.id}
              property={property}
              isFavourite={favouritePropertyIds.has(property.id)}
              onToggleFavourite={() => handleToggleFavourite(
                property.id, 
                favouritePropertyIds.has(property.id)
              )}
            />
          ))
        )}
      </div>

      {activeTab === 'all' && totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button 
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
