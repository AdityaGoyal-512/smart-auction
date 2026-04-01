import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IoAddCircleOutline } from 'react-icons/io5';
import { RiAuctionLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import api from '../services/api';
import useStore from '../store/useStore';
import { getSocket } from '../services/socket';
import AuctionCard from '../components/AuctionCard';
import './Dashboard.css';

const Dashboard = () => {
  const { auctions, setAuctions, user } = useStore();
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        const { data } = await api.get('/auctions');
        setAuctions(data);
      } catch (err) {
        toast.error('Failed to load auctions');
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();

    // Listen for real-time status changes
    const socket = getSocket();
    const handleStatusChange = () => {
      fetchAuctions();
    };

    socket.on('auctionStatusChange', handleStatusChange);

    return () => {
      socket.off('auctionStatusChange', handleStatusChange);
    };
  }, [setAuctions]);

  const filteredAuctions = auctions.filter((a) => {
    if (filter === 'all') return true;
    if (filter === 'mine') return a.creator?._id === user?._id;
    return a.status === filter;
  });

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loader">
            <div className="spinner" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="dashboard-header animate-fade-in">
          <div className="page-header">
            <h1>Auction Dashboard</h1>
            <p>Browse live auctions and place your bids</p>
          </div>
          <Link to="/create-auction" className="btn btn-primary" id="create-auction-btn">
            <IoAddCircleOutline />
            Create Auction
          </Link>
        </div>

        <div className="tabs animate-fade-in">
          {['all', 'active', 'pending', 'ended', 'mine'].map((f) => (
            <button
              key={f}
              className={`tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {filteredAuctions.length === 0 ? (
          <div className="empty-state animate-fade-in">
            <RiAuctionLine />
            <p>No auctions found</p>
            <Link to="/create-auction" className="btn btn-primary btn-sm">
              Create the first one
            </Link>
          </div>
        ) : (
          <div className="grid grid-3 stagger-children">
            {filteredAuctions.map((auction) => (
              <AuctionCard key={auction._id} auction={auction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
