import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getBookings,
  createBooking,
  updateBooking,
  deleteBooking,
} from '../utils/api';

const emptyForm = {
  destinationName: '',
  travelDate: '',
  numberOfTravelers: 1,
  packageType: 'Silver',
  price: '',
  bookingStatus: 'Pending',
  contactAddress: '',
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchBookings = useCallback(async () => {
    try {
      const { data } = await getBookings();
      setBookings(data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/login');
      }
    }
  }, [navigate]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchBookings();
  }, [navigate, fetchBookings]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const clearMessages = () => {
    setTimeout(() => {
      setError('');
      setSuccess('');
    }, 3000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      if (editingId) {
        await updateBooking(editingId, formData);
        setSuccess('Booking updated successfully!');
      } else {
        await createBooking(formData);
        setSuccess('Booking created successfully!');
      }
      setFormData(emptyForm);
      setEditingId(null);
      setFormOpen(false);
      fetchBookings();
      clearMessages();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
      clearMessages();
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (booking) => {
    setFormData({
      destinationName: booking.destinationName,
      travelDate: booking.travelDate.split('T')[0],
      numberOfTravelers: booking.numberOfTravelers,
      packageType: booking.packageType,
      price: booking.price,
      bookingStatus: booking.bookingStatus,
      contactAddress: booking.contactAddress,
    });
    setEditingId(booking._id);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this booking?')) return;
    try {
      await deleteBooking(id);
      setSuccess('Booking deleted successfully!');
      fetchBookings();
      clearMessages();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
      clearMessages();
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const cancelEdit = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setFormOpen(false);
  };

  const getStatusBadge = (status) => {
    const classes = {
      Pending: 'badge badge-pending',
      Confirmed: 'badge badge-confirmed',
      Cancelled: 'badge badge-cancelled',
    };
    return <span className={classes[status] || 'badge'}>{status}</span>;
  };

  const getPackageBadge = (type) => {
    const classes = {
      Silver: 'pkg-badge pkg-silver',
      Gold: 'pkg-badge pkg-gold',
      Platinum: 'pkg-badge pkg-platinum',
    };
    return <span className={classes[type] || 'pkg-badge'}>{type}</span>;
  };

  return (
    <div className="dashboard">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <span className="brand-icon">✈️</span>
          <span className="brand-text">TravelBook</span>
        </div>
        <div className="navbar-right">
          <span className="user-greeting">Hello, {user.name || 'Traveler'}!</span>
          <button onClick={handleLogout} className="btn btn-logout" id="logout-btn">
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        {/* Messages */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Toggle Form Button */}
        <div className="section-header">
          <h2>📋 Your Bookings</h2>
          <button
            onClick={() => {
              setFormOpen(!formOpen);
              if (formOpen) cancelEdit();
            }}
            className="btn btn-primary"
            id="toggle-form-btn"
          >
            {formOpen ? '✕ Close' : '+ New Booking'}
          </button>
        </div>

        {/* Booking Form */}
        {formOpen && (
          <div className="card form-card animate-slide-down">
            <h3>{editingId ? '✏️ Edit Booking' : '🌴 Create New Booking'}</h3>
            <form onSubmit={handleSubmit} className="booking-form">
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="destinationName">Destination</label>
                  <input
                    id="destinationName"
                    type="text"
                    name="destinationName"
                    placeholder="e.g. Maldives, Paris, Bali"
                    value={formData.destinationName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="travelDate">Travel Date</label>
                  <input
                    id="travelDate"
                    type="date"
                    name="travelDate"
                    value={formData.travelDate}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="numberOfTravelers">Travelers</label>
                  <input
                    id="numberOfTravelers"
                    type="number"
                    name="numberOfTravelers"
                    min="1"
                    value={formData.numberOfTravelers}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="packageType">Package Type</label>
                  <select
                    id="packageType"
                    name="packageType"
                    value={formData.packageType}
                    onChange={handleChange}
                    required
                  >
                    <option value="Silver">🥈 Silver</option>
                    <option value="Gold">🥇 Gold</option>
                    <option value="Platinum">💎 Platinum</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="price">Price (₹)</label>
                  <input
                    id="price"
                    type="number"
                    name="price"
                    min="0"
                    placeholder="25000"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="bookingStatus">Status</label>
                  <select
                    id="bookingStatus"
                    name="bookingStatus"
                    value={formData.bookingStatus}
                    onChange={handleChange}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="contactAddress">Contact Address</label>
                <textarea
                  id="contactAddress"
                  name="contactAddress"
                  placeholder="Your complete contact address"
                  value={formData.contactAddress}
                  onChange={handleChange}
                  required
                  rows={2}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading
                    ? 'Saving...'
                    : editingId
                    ? 'Update Booking'
                    : 'Create Booking'}
                </button>
                {editingId && (
                  <button type="button" onClick={cancelEdit} className="btn btn-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Bookings Table */}
        <div className="card table-card">
          {bookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🧳</div>
              <h3>No bookings yet</h3>
              <p>Click "New Booking" to create your first travel package!</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Destination</th>
                    <th>Travel Date</th>
                    <th>Travelers</th>
                    <th>Package</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Address</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking, index) => (
                    <tr key={booking._id} className="table-row-animate">
                      <td>{index + 1}</td>
                      <td className="destination-cell">{booking.destinationName}</td>
                      <td>{new Date(booking.travelDate).toLocaleDateString()}</td>
                      <td className="center-cell">{booking.numberOfTravelers}</td>
                      <td>{getPackageBadge(booking.packageType)}</td>
                      <td className="price-cell">₹{booking.price.toLocaleString()}</td>
                      <td>{getStatusBadge(booking.bookingStatus)}</td>
                      <td className="address-cell">{booking.contactAddress}</td>
                      <td className="actions-cell">
                        <button
                          onClick={() => handleEdit(booking)}
                          className="btn btn-edit"
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleDelete(booking._id)}
                          className="btn btn-delete"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
