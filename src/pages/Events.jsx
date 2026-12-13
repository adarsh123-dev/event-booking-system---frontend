import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

function Events() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    keyword: '',
    venue: '',
    category: '',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: ''
  });

  const [searching, setSearching] = useState(false);

  const fetchEvents = async (searchFilters = null) => {
    try {
      setError('');
      setSearching(true);

      const hasFilters = searchFilters &&
        Object.values(searchFilters).some(value => value !== '');

      const response = hasFilters
        ? await api.get('/events/search', {
            params: Object.fromEntries(
              Object.entries(searchFilters).filter(
                ([, value]) => value !== ''
              )
            )
          })
        : await api.get('/events');

      setEvents(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load events. Please try again.'
      );
    } finally {
      setLoading(false);
      setSearching(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (
      filters.minPrice !== '' &&
      filters.maxPrice !== '' &&
      Number(filters.minPrice) > Number(filters.maxPrice)
    ) {
      setError('Minimum price cannot exceed maximum price.');
      return;
    }

    if (
      filters.startDate &&
      filters.endDate &&
      filters.startDate > filters.endDate
    ) {
      setError('Start date cannot be after end date.');
      return;
    }

    fetchEvents(filters);
  };

  const handleClear = () => {
    const emptyFilters = {
      keyword: '',
      venue: '',
      category: '',
      startDate: '',
      endDate: '',
      minPrice: '',
      maxPrice: ''
    };

    setFilters(emptyFilters);
    fetchEvents(emptyFilters);
  };

  if (loading) {
    return (
      <div className="events-container">
        <h2>Discovering amazing events...</h2>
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
          <p>Matching Events</p>
        </div>

        <div>
          <h2>
            {events.reduce(
              (total, event) => total + (event.availableSeats || 0),
              0
            )}
          </h2>
          <p>Available Tickets</p>
        </div>
      </section>

      <section className="events-container">

        <h2 className="event-search-title">
          Find Your Event
        </h2>

        <form className="event-search-form" onSubmit={handleSearch}>

          <input
            type="text"
            name="keyword"
            placeholder="Search event name or description"
            value={filters.keyword}
            onChange={handleChange}
          />

          <input
            type="text"
            name="venue"
            placeholder="Enter venue"
            value={filters.venue}
            onChange={handleChange}
          />

          <input
            type="text"
            name="category"
            placeholder="Enter category (e.g. Technology)"
            value={filters.category}
            onChange={handleChange}
          />

          <div className="event-filter-field">
            <label htmlFor="event-start-date">Start Date</label>
            <input
              id="event-start-date"
              type="datetime-local"
              name="startDate"
              value={filters.startDate}
              onChange={handleChange}
            />
          </div>

          <div className="event-filter-field">
            <label htmlFor="event-end-date">End Date</label>
            <input
              id="event-end-date"
              type="datetime-local"
              name="endDate"
              value={filters.endDate}
              onChange={handleChange}
            />
          </div>

          <div className="event-filter-field">
            <label htmlFor="event-min-price">Minimum Price</label>
            <input
              id="event-min-price"
              type="number"
              name="minPrice"
              placeholder="Minimum price"
              min="0"
              value={filters.minPrice}
              onChange={handleChange}
            />
          </div>

          <div className="event-filter-field">
            <label htmlFor="event-max-price">Maximum Price</label>
            <input
              id="event-max-price"
              type="number"
              name="maxPrice"
              placeholder="Maximum price"
              min="0"
              value={filters.maxPrice}
              onChange={handleChange}
            />
          </div>

          <div className="event-filter-buttons">
            <button
              type="submit"
              className="event-search-button"
              disabled={searching}
            >
              {searching ? 'Searching...' : 'Search Events'}
            </button>

            <button
              type="button"
              className="event-clear-button"
              onClick={handleClear}
            >
              Clear Filters
            </button>
          </div>

        </form>

        {error && <p className="error-message">{error}</p>}

        <h2>All Events</h2>

        <div className="events-grid">

          {events.length === 0 ? (
            <p>No matching events found.</p>
          ) : (
            events.map((event) => (
              <div className="event-card" key={event.id}>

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
                    {event.category || 'LIVE EVENT'}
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
                    onClick={() => navigate(`/booking/${event.id}`)}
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