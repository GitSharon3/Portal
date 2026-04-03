import React from 'react';
import { Property } from 'services/api';
import './PropertyCard.css';

interface PropertyCardProps {
  property: Property;
  isFavourite: boolean;
  onToggleFavourite: () => void;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ 
  property, 
  isFavourite, 
  onToggleFavourite 
}) => {
  return (
    <div className="property-card">
      <div className="property-image">
        {property.image_url ? (
          <img src={property.image_url} alt={property.title} />
        ) : (
          <div className="property-placeholder">
            <span>{property.title.charAt(0)}</span>
          </div>
        )}
      </div>
      <div className="property-content">
        <h3>{property.title}</h3>
        <p className="property-description">{property.description}</p>
        <div className="property-footer">
          <span className="property-date">
            Added {new Date(property.created_at).toLocaleDateString()}
          </span>
          <button 
            className={`favourite-button ${isFavourite ? 'active' : ''}`}
            onClick={onToggleFavourite}
            title={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
          >
            {isFavourite ? '❤️' : '🤍'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
