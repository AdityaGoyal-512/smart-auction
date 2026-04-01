import { Link } from 'react-router-dom';
import { IoTimeOutline } from 'react-icons/io5';
import { HiOutlineUsers } from 'react-icons/hi';
import CountdownTimer from './CountdownTimer';
import './AuctionCard.css';

const AuctionCard = ({ auction }) => {
  const {
    _id,
    title,
    description,
    currentPrice,
    startingPrice,
    status,
    bidCount,
    endTime,
    startTime,
    creator,
    highestBidder,
  } = auction;

  return (
    <Link to={`/auction/${_id}`} className="auction-card glass-card" id={`auction-${_id}`}>
      <div className="auction-card-header">
        <span className={`badge badge-${status}`}>{status}</span>
        {status === 'active' && <span className="live-dot" />}
      </div>

      <h3 className="auction-card-title">{title}</h3>
      <p className="auction-card-desc">
        {description?.length > 100 ? description.slice(0, 100) + '…' : description}
      </p>

      <div className="auction-card-price">
        <div>
          <span className="price-label">Current Price</span>
          <span className="price-value">${currentPrice?.toLocaleString()}</span>
        </div>
        <div>
          <span className="price-label">Starting</span>
          <span className="price-start">${startingPrice?.toLocaleString()}</span>
        </div>
      </div>

      <div className="auction-card-meta">
        <span className="meta-item">
          <HiOutlineUsers />
          {bidCount || 0} bids
        </span>
        <span className="meta-item">
          <IoTimeOutline />
          {status === 'active' ? (
            <CountdownTimer endTime={endTime} compact />
          ) : status === 'pending' ? (
            <>Starts {new Date(startTime).toLocaleDateString()}</>
          ) : (
            'Ended'
          )}
        </span>
      </div>

      {creator && (
        <div className="auction-card-footer">
          by <strong>{creator.username || 'Unknown'}</strong>
          {highestBidder && (
            <span className="highest-bidder">
              Lead: {highestBidder.username}
            </span>
          )}
        </div>
      )}
    </Link>
  );
};

export default AuctionCard;
