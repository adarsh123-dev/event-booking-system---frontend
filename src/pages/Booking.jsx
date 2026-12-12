
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosConfig';

function Booking() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Fetch selected event details
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${eventId}`);
        setEvent(response.data);
      } catch (error) {
        setMessage(
          error.response?.data?.message || 'Unable to load event details.'
        );
      } finally {
        setFetching(false);
      }
    };

    fetchEvent();
  }, [eventId]);

  // Calculate total price
  const totalAmount = event
    ? Number(event.ticketPrice) * Number(quantity)
    : 0;

  // Handle booking
  const handleBooking = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!event || quantity < 1) {
      setMessage('Please select a valid ticket quantity.');
      return;
    }

    if (quantity > event.availableSeats) {
      setMessage('Not enough tickets available.');
      return;
    }

    try {
      setLoading(true);

      await api.post('/bookings', {
        eventId: Number(eventId),
        quantity: Number(quantity)
      });

      setMessage('Booking confirmed successfully!');

      setTimeout(() => {
        navigate('/my-bookings');
      }, 1500);

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Booking failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="booking-container">
        <h2>Loading event details...</h2>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="booking-container">
        <h2>Event not found</h2>
        <p>{message}</p>
        <button onClick={() => navigate('/events')}>
          Back to Events
        </button>
      </div>
    );
  }

  return (
    <div className="booking-page">

      <div className="booking-header">
        <h1>Complete Your Booking</h1>
        <p>You're just one step away from your next experience!</p>
      </div>

      <div className="booking-card">

        {/* Event Summary */}
        <div className="booking-event-info">
          <span className="event-label">SELECTED EVENT</span>

          <h2>{event.eventName}</h2>

          <p>{event.description}</p>

          <div className="booking-info">
            <p>
              <strong>📍 Venue:</strong> {event.venue}
            </p>

            <p>
              <strong>📅 Date:</strong>{' '}
              {new Date(event.eventDate).toLocaleString()}
            </p>

            <p>
              <strong>🎟️ Available Seats:</strong>{' '}
              {event.availableSeats}
            </p>
          </div>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleBooking} className="booking-form">

          <h2>Ticket Details</h2>

          <label>Ticket Price</label>
          <h3 className="booking-price">
            ₹{Number(event.ticketPrice).toFixed(2)}
          </h3>

          <label htmlFor="quantity">Number of Tickets</label>

          <input
            id="quantity"
            type="number"
            min="1"
            max={event.availableSeats}
            value={quantity}
            onChange={(e) => {
              setQuantity(Math.max(1, Number(e.target.value)));
            }}
            required
            disabled={loading || event.availableSeats <= 0}
          />

          <div className="booking-total">
            <span>Total Amount</span>
            <h2>₹{totalAmount.toFixed(2)}</h2>
          </div>

          {event.availableSeats <= 0 && (
            <p>Sorry, this event is sold out.</p>
          )}

          <button
            type="submit"
            disabled={loading || event.availableSeats <= 0}
          >
            {loading ? 'Processing...' : 'Confirm Booking'}
          </button>

          <p className="booking-message">{message}</p>

        </form>
      </div>
    </div>
  );
}

export default Booking;
