
import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings/my');
      setBookings(response.data);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Unable to load bookings. Please login first.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setMessage('');

      await api.put(`/bookings/${bookingId}/cancel`);

      setMessage('Booking cancelled successfully!');

      await fetchBookings();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Cancellation failed. Please try again.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="booking-history-page">
        <h2>Loading your bookings...</h2>
      </div>
    );
  }

  const confirmedCount = bookings.filter(
    booking => booking.status === 'CONFIRMED'
  ).length;

  const cancelledCount = bookings.filter(
    booking => booking.status === 'CANCELLED'
  ).length;

  return (
    <div className="booking-history-page">

      {/* Header */}
      <section className="history-header">
        <h1>My Bookings</h1>
        <p>Manage your event tickets and booking history.</p>
      </section>

      {/* Statistics */}
      <section className="booking-stats">

        <div className="stat-card">
          <h2>{bookings.length}</h2>
          <p>Total Bookings</p>
        </div>

        <div className="stat-card">
          <h2>{confirmedCount}</h2>
          <p>Confirmed</p>
        </div>

        <div className="stat-card">
          <h2>{cancelledCount}</h2>
          <p>Cancelled</p>
        </div>

      </section>

      {/* Booking List */}
      <section className="events-container">

        <h2>Booking History</h2>

        {message && (
          <p className="booking-history-message">{message}</p>
        )}

        {bookings.length === 0 ? (
          <div className="empty-bookings">
            <h2>No Bookings Yet</h2>
            <p>Your event booking history will appear here.</p>
          </div>
        ) : (

          <div className="events-grid">

            {bookings.map((booking) => (
              <div
                className="history-card"
                key={booking.bookingId}
              >

                <div className="history-card-header">
                  <span>BOOKING #{booking.bookingId}</span>

                  <span
                    className={
                      booking.status === 'CONFIRMED'
                        ? 'status-confirmed'
                        : 'status-cancelled'
                    }
                  >
                    {booking.status}
                  </span>
                </div>

                <h2>{booking.eventName}</h2>

                <div className="history-details">

                  <p>
                    <strong>Customer:</strong>
                    {booking.customerName}
                  </p>

                  <p>
                    <strong>Email:</strong>
                    {booking.customerEmail}
                  </p>

                  <p>
                    <strong>Venue:</strong>
                    {booking.venue}
                  </p>

                  <p>
                    <strong>Tickets:</strong>
                    {booking.quantity}
                  </p>

                  <p>
                    <strong>Booking Date:</strong>
                    {booking.bookingDate
                      ? new Date(booking.bookingDate).toLocaleString()
                      : 'Not available'}
                  </p>

                </div>

                <div className="history-card-footer">

                  <div>
                    <span>Total Amount</span>
                    <h3>
                      ₹{Number(booking.totalAmount).toFixed(2)}
                    </h3>
                  </div>

                  {booking.status === 'CONFIRMED' && (
                    <button
                      onClick={() => cancelBooking(booking.bookingId)}
                      disabled={cancellingId === booking.bookingId}
                      className="cancel-booking-btn"
                    >
                      {cancellingId === booking.bookingId
                        ? 'Cancelling...'
                        : 'Cancel Booking'}
                    </button>
                  )}

                </div>

              </div>
            ))}

          </div>
        )}

      </section>
    </div>
  );
}

export default MyBookings;
