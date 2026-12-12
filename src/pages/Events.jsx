
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

function Events() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events');
        setEvents(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Unable to load events. Please login first.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  if (loading) {
    return (
      <div className="events-container">
        <h2>Discovering amazing events...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="events-container">
        <h2>Unable to load events</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="events-page">

      <section className="events-header">
        <span>FIND YOUR NEXT EXPERIENCE</span>
        <h1>Discover Upcoming Events</h1>
        <p>
          Explore exciting events and book your tickets
          before they sell out.
        </p>
      </section>

      <section className="event-stats">
        <div>
          <h2>{events.length}</h2>
          <p>Total Events</p>
        </div>

        <div>
          <h2>
            {events.reduce(
              (total, event) => total + event.availableSeats,
              0
            )}
          </h2>
          <p>Available Tickets</p>
        </div>
      </section>

      <section className="events-container">
        <h2>All Events</h2>

        <div className="events-grid">

          {events.length === 0 ? (
            <p>No events available right now.</p>
          ) : (
            events.map((event) => (
              <div className="event-card" key={event.id}>

                {/* Event Poster */}
                {event.imageUrl ? (
                  <img
                    src={`http://localhost:8091${event.imageUrl}`}
                    alt={event.eventName}
                    className="event-card-image"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="event-image-placeholder">
                    <span>🎟️</span>
                    <p>Event Poster</p>
                  </div>
                )}

                <div className="event-card-top">
                  <span className="event-label">
                    LIVE EVENT
                  </span>

                  <span
                    className={
                      event.availableSeats > 0
                        ? 'available-label'
                        : 'soldout-label'
                    }
                  >
                    {event.availableSeats > 0
                      ? 'Available'
                      : 'Sold Out'}
                  </span>
                </div>

                <h2>{event.eventName}</h2>

                <p className="event-description">
                  {event.description}
                </p>

                <div className="event-details">
                  <p>
                    <strong>📍 Venue</strong>
                    <br />
                    {event.venue}
                  </p>

                  <p>
                    <strong>📅 Date & Time</strong>
                    <br />
                    {new Date(event.eventDate).toLocaleString()}
                  </p>

                  <p>
                    <strong>🎟️ Available Seats</strong>
                    <br />
                    {event.availableSeats}
                  </p>
                </div>

                <div className="event-card-footer">
                  <div>
                    <span>Ticket Price</span>
                    <h3>₹{event.ticketPrice}</h3>
                  </div>

                  <button
                    onClick={() =>
                      navigate(`/booking/${event.id}`)
                    }
                    disabled={event.availableSeats <= 0}
                  >
                    {event.availableSeats > 0
                      ? 'Book Now →'
                      : 'Sold Out'}
                  </button>
                </div>

              </div>
            ))
          )}

        </div>
      </section>
    </div>
  );
}

export default Events;
