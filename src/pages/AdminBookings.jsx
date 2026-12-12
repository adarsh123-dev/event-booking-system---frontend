
import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const response = await api.get('/bookings/admin/all');
        setBookings(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load all bookings.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  if (loading) return <h2>Loading bookings...</h2>;

  return (
    <div className="events-container">
      <h1>All Customer Bookings</h1>

      {error && <p>{error}</p>}

      {!error && bookings.length === 0 && (
        <p>No bookings found.</p>
      )}

      <div className="events-grid">
        {bookings.map((booking) => (
          <div className="event-card" key={booking.bookingId}>
            <h2>{booking.eventName}</h2>

            <p>Booking ID: {booking.bookingId}</p>
            <p>Customer: {booking.customerName}</p>
            <p>Email: {booking.customerEmail}</p>
            <p>Tickets: {booking.quantity}</p>
            <p>Total Amount: ₹{booking.totalAmount}</p>
            <p>Status: {booking.status}</p>
            <p>
              Booking Date:{' '}
              {new Date(booking.bookingDate).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminBookings;
