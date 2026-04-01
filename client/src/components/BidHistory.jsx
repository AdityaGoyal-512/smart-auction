import './BidHistory.css';

const BidHistory = ({ bids = [] }) => {
  if (bids.length === 0) {
    return (
      <div className="bid-history-empty">
        <p>No bids yet. Be the first!</p>
      </div>
    );
  }

  return (
    <div className="bid-history">
      <div className="bid-history-header">
        <h3>Bid History</h3>
        <span className="bid-count">{bids.length} bids</span>
      </div>
      <ul className="bid-list">
        {bids.map((bid, index) => (
          <li
            key={bid._id || index}
            className={`bid-item ${index === 0 ? 'latest' : ''} ${bid.flagged ? 'flagged' : ''}`}
          >
            <div className="bid-item-left">
              <span className="bid-avatar">
                {bid.bidder?.username?.charAt(0).toUpperCase() || '?'}
              </span>
              <div>
                <span className="bid-user">{bid.bidder?.username || 'Anonymous'}</span>
                <span className="bid-time">
                  {new Date(bid.createdAt).toLocaleTimeString()}
                </span>
              </div>
            </div>
            <div className="bid-item-right">
              <span className="bid-amount">${bid.amount?.toLocaleString()}</span>
              {bid.flagged && <span className="badge badge-flagged">Flagged</span>}
              {index === 0 && <span className="badge badge-active">Highest</span>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BidHistory;
