import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { IoWarningOutline, IoFlagOutline } from 'react-icons/io5';
import toast from 'react-hot-toast';
import api from '../services/api';
import { getSocket } from '../services/socket';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [suspicious, setSuspicious] = useState({ flaggedBids: [], flaggedUsers: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, suspiciousRes] = await Promise.all([
          api.get('/admin/analytics'),
          api.get('/admin/suspicious'),
        ]);
        setAnalytics(analyticsRes.data);
        setSuspicious(suspiciousRes.data);
      } catch (err) {
        toast.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Listen for real-time suspicious activity
    const socket = getSocket();
    socket.on('suspiciousActivity', (data) => {
      toast.error(`🚨 Suspicious activity: ${data.reasons.join(', ')} by ${data.bidder}`);
      fetchData(); // Refresh
    });

    return () => {
      socket.off('suspiciousActivity');
    };
  }, []);

  const handleToggleFlag = async (userId) => {
    try {
      const { data } = await api.put(`/admin/users/${userId}/flag`);
      toast.success(`User ${data.username} ${data.flagged ? 'flagged' : 'unflagged'}`);
      // Refresh suspicious data
      const res = await api.get('/admin/suspicious');
      setSuspicious(res.data);
    } catch (err) {
      toast.error('Failed to update flag');
    }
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

  return (
    <div className="page">
      <div className="container">
        <div className="page-header animate-fade-in">
          <h1>Admin Dashboard</h1>
          <p>Monitor auctions, track trends, and manage suspicious activity</p>
        </div>

        <div className="tabs animate-fade-in">
          {['overview', 'suspicious', 'users'].map((t) => (
            <button
              key={t}
              className={`tab ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {tab === 'overview' && analytics && (
          <div className="admin-overview animate-fade-in">
            {/* Stats grid */}
            <div className="grid grid-4 stagger-children">
              <div className="glass-card stat-card">
                <div className="stat-value">{analytics.totalAuctions}</div>
                <div className="stat-label">Total Auctions</div>
              </div>
              <div className="glass-card stat-card">
                <div className="stat-value">{analytics.activeAuctions}</div>
                <div className="stat-label">Active</div>
              </div>
              <div className="glass-card stat-card">
                <div className="stat-value">{analytics.totalBids}</div>
                <div className="stat-label">Total Bids</div>
              </div>
              <div className="glass-card stat-card">
                <div className="stat-value">{analytics.totalUsers}</div>
                <div className="stat-label">Users</div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-2" style={{ marginTop: 24 }}>
              <div className="glass-card chart-card">
                <h3>Bid Volume (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={analytics.bidTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis
                      dataKey="_id"
                      tick={{ fill: '#9a9ab0', fontSize: 12 }}
                      tickFormatter={(v) => v?.slice(5)}
                    />
                    <YAxis tick={{ fill: '#9a9ab0', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(20,20,35,0.95)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: 8,
                        color: '#f0f0f5',
                      }}
                    />
                    <Bar dataKey="count" fill="#6c5ce7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="glass-card chart-card">
                <h3>Bid Amount Trends</h3>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={analytics.bidTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis
                      dataKey="_id"
                      tick={{ fill: '#9a9ab0', fontSize: 12 }}
                      tickFormatter={(v) => v?.slice(5)}
                    />
                    <YAxis tick={{ fill: '#9a9ab0', fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(20,20,35,0.95)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: 8,
                        color: '#f0f0f5',
                      }}
                    />
                    <Line type="monotone" dataKey="totalAmount" stroke="#a29bfe" strokeWidth={2} dot={{ fill: '#6c5ce7' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top auctions */}
            {analytics.topAuctions?.length > 0 && (
              <div className="glass-card" style={{ padding: 24, marginTop: 24 }}>
                <h3 style={{ marginBottom: 16 }}>Top Auctions by Bid Count</h3>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Status</th>
                      <th>Bids</th>
                      <th>Current Price</th>
                      <th>Creator</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.topAuctions.map((a) => (
                      <tr key={a._id}>
                        <td>{a.title}</td>
                        <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                        <td>{a.bidCount}</td>
                        <td>${a.currentPrice?.toLocaleString()}</td>
                        <td>{a.creator?.username || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'suspicious' && (
          <div className="admin-suspicious animate-fade-in">
            <div className="glass-card" style={{ padding: 24 }}>
              <div className="section-header">
                <h3><IoWarningOutline /> Flagged Bids</h3>
                <span className="badge badge-flagged">{suspicious.flaggedBids.length} flagged</span>
              </div>

              {suspicious.flaggedBids.length === 0 ? (
                <div className="empty-state">
                  <p>No suspicious bids detected</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Bidder</th>
                      <th>Auction</th>
                      <th>Amount</th>
                      <th>Reason</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suspicious.flaggedBids.map((bid) => (
                      <tr key={bid._id}>
                        <td>{bid.bidder?.username || '—'}</td>
                        <td>{bid.auction?.title || '—'}</td>
                        <td>${bid.amount?.toLocaleString()}</td>
                        <td className="reason-cell">{bid.reason || '—'}</td>
                        <td>{new Date(bid.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="admin-users animate-fade-in">
            <div className="glass-card" style={{ padding: 24 }}>
              <div className="section-header">
                <h3><IoFlagOutline /> Flagged Users</h3>
              </div>

              {suspicious.flaggedUsers.length === 0 ? (
                <div className="empty-state">
                  <p>No flagged users</p>
                </div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suspicious.flaggedUsers.map((u) => (
                      <tr key={u._id}>
                        <td>{u.username}</td>
                        <td>{u.email}</td>
                        <td>
                          <span className="badge badge-flagged">Flagged</span>
                        </td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => handleToggleFlag(u._id)}
                          >
                            Unflag
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
