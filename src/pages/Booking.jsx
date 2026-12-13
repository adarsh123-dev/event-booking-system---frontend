
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosConfig';

function Booking() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Fetch selected event details
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setFetching(true);
        setMessage('');

        const response = await api.get(`/events/${eventId}`);
        setEvent(response.data);

      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          'Unable to load event details.'
        );
        setMessageType('error');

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

  // Validate booking form
  const validateBooking = () => {
    const tickets = Number(quantity);

    if (!Number.isInteger(tickets) || tickets < 1) {
      return 'Please enter a valid ticket quantity.';
    }

    if (tickets > event.availableSeats) {
      return 'Not enough tickets available.';
    }

    if (new Date(event.eventDate) <= new Date()) {
      return 'This event is no longer available for booking.';
    }

    if (!Number.isFinite(Number(event.ticketPrice)) ||
        Number(event.ticketPrice) < 0) {
      return 'Invalid ticket price.';
    }

    return '';
  };

  // Handle booking
  const handleBooking = async (e) => {
    e.preventDefault();

    if (loading) return;

    setMessage('');
    setMessageType('');

    if (!event) {
      setMessage('Event details are unavailable.');
      setMessageType('error');
      return;
    }

    const validationError = validateBooking();

    if (validationError) {
      setMessage(validationError);
      setMessageType('error');
      return;
    }

    try {
      setLoading(true);

      await api.post('/bookings', {
        eventId: Number(eventId),
        quantity: Number(quantity)
      });

      setMessage('Booking confirmed successfully!');
      setMessageType('success');

      setTimeout(() => {
        navigate('/my-bookings');
      }, 1500);

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        error.response?.data?.error ||
        (error.response?.status === 401
          ? 'Your session has expired. Please login again.'
          : 'Booking failed. Please try again.')
      );

      setMessageType('error');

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

          <label htmlFor="quantity">
            Number of Tickets
          </label>

          <input
            id="quantity"
            type="number"
            min="1"
            max={event.availableSeats}
            step="1"
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value);
              setMessage('');
              setMessageType('');
            }}
            required
            disabled={loading || event.availableSeats <= 0}
          />

          <div className="booking-total">
            <span>Total Amount</span>
            <h2>₹{totalAmount.toFixed(2)}</h2>
          </div>

          {event.availableSeats <= 0 && (
            <p className="booking-error">
              Sorry, this event is sold out.
            </p>
          )}

          {message && (
            <p className={`booking-feedback ${messageType}`}>
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={
              loading ||
              event.availableSeats <= 0 ||
              !quantity ||
              !Number.isInteger(Number(quantity)) ||
              Number(quantity) < 1 ||
              Number(quantity) > event.availableSeats
            }
          >
            {loading ? 'Processing...' : 'Confirm Booking'}
          </button>

        </form>
      </div>
    </div>
  );
}

export default Booking;
