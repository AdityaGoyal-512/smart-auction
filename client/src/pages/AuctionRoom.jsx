import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IoSendSharp, IoTrashOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import api from '../services/api';
import useStore from '../store/useStore';
import { getSocket } from '../services/socket';
import CountdownTimer from '../components/CountdownTimer';
import BidHistory from '../components/BidHistory';
import './AuctionRoom.css';

const AuctionRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token, currentAuction, setCurrentAuction, bids, setBids, addBid, updateAuctionPrice, addNotification } = useStore();
  const [bidAmount, setBidAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const socketRef = useRef(null);

  // Fetch auction data
  useEffect(() => {
    const fetchAuction = async () => {
      try {
        const { data } = await api.get(`/auctions/${id}`);
        setCurrentAuction(data.auction);
        setBids(data.bids);
      } catch (err) {
        toast.error('Auction not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchAuction();
  }, [id, setCurrentAuction, setBids, navigate]);

  // Socket.IO real-time
  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    socket.emit('joinAuction', id);

    socket.on('newBid', (data) => {
      addBid(data.bid);
      updateAuctionPrice(id, data.currentPrice, data.highestBidder, data.bidCount);
    });

    socket.on('outbid', (data) => {
      if (data.outbidUserId === user?._id) {
        toast.error(`You've been outbid by ${data.newBidder}! New price: $${data.newAmount}`);
        addNotification({
          message: `Outbid on "${data.auctionTitle}" — new price $${data.newAmount}`,
          type: 'outbid',
        });
      }
    });

    socket.on('auctionEnded', (data) => {
      if (data.auctionId === id) {
        setCurrentAuction((prev) => ({ ...prev, status: 'ended' }));
        toast.success(
          data.winner
            ? `Auction ended! Winner: ${data.winner.username} at $${data.finalPrice}`
            : 'Auction ended with no bids.'
        );
      }
    });

    socket.on('bidError', (data) => {
      toast.error(data.message);
      setPlacing(false);
    });

    return () => {
      socket.emit('leaveAuction', id);
      socket.off('newBid');
      socket.off('outbid');
      socket.off('auctionEnded');
      socket.off('bidError');
    };
  }, [id, user, addBid, updateAuctionPrice, addNotification]);

  const handlePlaceBid = (e) => {
    e.preventDefault();
    const amount = parseFloat(bidAmount);

    if (!amount || amount <= 0) {
      return toast.error('Enter a valid bid amount');
    }

    if (currentAuction && amount <= currentAuction.currentPrice) {
      return toast.error(`Bid must be higher than $${currentAuction.currentPrice}`);
    }

    setPlacing(true);
    socketRef.current?.emit('placeBid', {
      auctionId: id,
      amount,
      token,
    });

    setBidAmount('');
    setTimeout(() => setPlacing(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this auction?')) return;
    try {
      await api.delete(`/auctions/${id}`);
      toast.success('Auction deleted');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const suggestBid = (multiplier) => {
    if (!currentAuction) return;
    const increment = Math.max(1, currentAuction.currentPrice * multiplier);
    setBidAmount(Math.ceil(currentAuction.currentPrice + increment).toString());
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loader"><div className="spinner" /></div>
        </div>
      </div>
    );
  }

  if (!currentAuction) return null;

  const isCreator = currentAuction.creator?._id === user?._id;
  const isActive = currentAuction.status === 'active';
  const isHighestBidder = currentAuction.highestBidder?._id === user?._id;

  return (
    <div className="page">
      <div className="container">
        <div className="auction-room animate-fade-in">
          {/* Left panel — auction info */}
          <div className="auction-info-panel">
            <div className="glass-card auction-detail-card">
              <div className="auction-detail-header">
                <div>
                  <span className={`badge badge-${currentAuction.status}`}>
                    {currentAuction.status}
                  </span>
                  {isActive && <span className="live-dot" style={{ marginLeft: 8 }} />}
                </div>
                {(isCreator || user?.role === 'admin') && currentAuction.status !== 'active' && (
                  <button className="btn btn-sm btn-danger" onClick={handleDelete}>
                    <IoTrashOutline /> Delete
                  </button>
                )}
              </div>

              <h1 className="auction-title">{currentAuction.title}</h1>
              <p className="auction-description">{currentAuction.description}</p>

              <div className="auction-price-block glass-card">
                <div className="price-row">
                  <div>
                    <span className="price-label">Current Price</span>
                    <span className="price-value-large">
                      ${currentAuction.currentPrice?.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="price-label">Starting Price</span>
                    <span className="price-start">${currentAuction.startingPrice?.toLocaleString()}</span>
                  </div>
                </div>
                <div className="price-meta">
                  <span>{currentAuction.bidCount || 0} total bids</span>
                  {currentAuction.highestBidder && (
                    <span>
                      Leading: <strong>{currentAuction.highestBidder.username}</strong>
                      {isHighestBidder && <span className="you-badge">You!</span>}
                    </span>
                  )}
                </div>
              </div>

              {/* Countdown */}
              {isActive && (
                <div className="countdown-section">
                  <CountdownTimer endTime={currentAuction.endTime} />
                </div>
              )}

              {currentAuction.status === 'pending' && (
                <div className="countdown-section">
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
                    Starts: {new Date(currentAuction.startTime).toLocaleString()}
                  </p>
                </div>
              )}

              {currentAuction.status === 'ended' && (
                <div className="ended-banner glass-card">
                  <h3>🏆 Auction Ended</h3>
                  {currentAuction.highestBidder ? (
                    <p>
                      Winner: <strong>{currentAuction.highestBidder.username}</strong> at{' '}
                      <strong>${currentAuction.currentPrice?.toLocaleString()}</strong>
                    </p>
                  ) : (
                    <p>No bids were placed.</p>
                  )}
                </div>
              )}

              {/* Bid form */}
              {isActive && user && !isCreator && (
                <form onSubmit={handlePlaceBid} className="bid-form" id="bid-form">
                  <div className="bid-suggestions">
                    <button type="button" className="btn btn-sm btn-secondary" onClick={() => suggestBid(0.05)}>+5%</button>
                    <button type="button" className="btn btn-sm btn-secondary" onClick={() => suggestBid(0.1)}>+10%</button>
                    <button type="button" className="btn btn-sm btn-secondary" onClick={() => suggestBid(0.25)}>+25%</button>
                  </div>
                  <div className="bid-input-row">
                    <div className="bid-input-wrapper">
                      <span className="bid-currency">$</span>
                      <input
                        type="number"
                        className="form-control bid-input"
                        placeholder={`Min: $${(currentAuction.currentPrice + 1).toLocaleString()}`}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        min={currentAuction.currentPrice + 1}
                        step="1"
                        id="bid-amount-input"
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary btn-lg"
                      disabled={placing}
                      id="place-bid-btn"
                    >
                      <IoSendSharp />
                      {placing ? 'Placing…' : 'Place Bid'}
                    </button>
                  </div>
                </form>
              )}

              {isCreator && isActive && (
                <p className="creator-notice">You cannot bid on your own auction.</p>
              )}

              <div className="auction-meta-info">
                <span>Created by: {currentAuction.creator?.username || 'Unknown'}</span>
                <span>Started: {new Date(currentAuction.startTime).toLocaleString()}</span>
                <span>Ends: {new Date(currentAuction.endTime).toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Right panel — bid history */}
          <div className="bid-history-panel">
            <div className="glass-card" style={{ padding: '24px' }}>
              <BidHistory bids={bids} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionRoom;
