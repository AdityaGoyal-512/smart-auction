import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import './CreateAuction.css';

const CreateAuction = () => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    startingPrice: '',
    startTime: '',
    endTime: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title || !form.startingPrice || !form.startTime || !form.endTime) {
      return toast.error('Please fill in all required fields');
    }

    if (Number(form.startingPrice) <= 0) {
      return toast.error('Starting price must be greater than 0');
    }

    if (new Date(form.endTime) <= new Date(form.startTime)) {
      return toast.error('End time must be after start time');
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auctions', {
        ...form,
        startingPrice: Number(form.startingPrice),
      });
      toast.success('Auction created successfully!');
      navigate(`/auction/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create auction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="create-auction-wrapper animate-fade-in">
          <div className="create-auction-card glass-card">
            <div className="page-header">
              <h1>Create Auction</h1>
              <p>Set up your auction and start receiving bids</p>
            </div>

            <form onSubmit={handleSubmit} className="create-auction-form" id="create-auction-form">
              <div className="form-group">
                <label htmlFor="title">Title *</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Vintage Watch Collection"
                  value={form.title}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  className="form-control"
                  placeholder="Describe your item and auction details…"
                  value={form.description}
                  onChange={handleChange}
                  rows={4}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="startingPrice">Starting Price ($) *</label>
                  <input
                    id="startingPrice"
                    name="startingPrice"
                    type="number"
                    className="form-control"
                    placeholder="100"
                    min="0"
                    step="0.01"
                    value={form.startingPrice}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="startTime">Start Time *</label>
                  <input
                    id="startTime"
                    name="startTime"
                    type="datetime-local"
                    className="form-control"
                    value={form.startTime}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="endTime">End Time *</label>
                  <input
                    id="endTime"
                    name="endTime"
                    type="datetime-local"
                    className="form-control"
                    value={form.endTime}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/')}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={loading}
                >
                  {loading ? 'Creating…' : 'Create Auction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateAuction;
