
import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';

const emptyForm = {
  eventName: '',
  description: '',
  eventCode: '',
  eventDate: '',
  venue: '',
  ticketPrice: '',
  totalSeats: ''
};

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  // Create image preview and clean up temporary URL
  useEffect(() => {
    if (!imageFile) {
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const fetchEvents = async () => {
    try {
      const response = await api.get('/events');
      setEvents(response.data);
    } catch (error) {
      setMessage('Unable to load events.');
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage('Please select a valid image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image size must be below 5 MB.');
      e.target.value = '';
      return;
    }

    setImageFile(file);
    setMessage('');
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setImageFile(null);
    setPreviewUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!editingId && !imageFile) {
      setMessage('Please select an event image.');
      return;
    }

    const eventData = {
      ...formData,
      ticketPrice: Number(formData.ticketPrice),
      totalSeats: Number(formData.totalSeats)
    };

    const formDataToSend = new FormData();

    formDataToSend.append(
      'event',
      new Blob(
        [JSON.stringify(eventData)],
        { type: 'application/json' }
      )
    );

    if (imageFile) {
      formDataToSend.append('image', imageFile);
    }

    try {
      if (editingId) {
        await api.put(
          `/events/${editingId}/with-image`,
          formDataToSend,
          {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          }
        );

        setMessage('Event updated successfully!');
      } else {
        await api.post(
          '/events/with-image',
          formDataToSend,
          {
            headers: {
              'Content-Type': 'multipart/form-data'
            }
          }
        );

        setMessage('Event created successfully!');
      }

      resetForm();
      await fetchEvents();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Unable to save event.'
      );
    }
  };

  const editEvent = (event) => {
    setEditingId(event.id);

    setFormData({
      eventName: event.eventName,
      description: event.description,
      eventCode: event.eventCode,
      eventDate: event.eventDate?.slice(0, 16),
      venue: event.venue,
      ticketPrice: event.ticketPrice,
      totalSeats: event.totalSeats
    });

    setImageFile(null);

    setPreviewUrl(
      event.imageUrl
        ? `http://localhost:8091${event.imageUrl}`
        : ''
    );

    setMessage('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      await api.delete(`/events/${id}`);
      setMessage('Event deleted successfully!');

      if (editingId === id) {
        resetForm();
      }

      await fetchEvents();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        'Unable to delete event.'
      );
    }
  };

  return (
    <div className="events-container">

      <h1>Admin Dashboard</h1>

      <div className="auth-container">

        <h2>
          {editingId ? 'Update Event' : 'Create New Event'}
        </h2>

        <form onSubmit={handleSubmit}>

          <input
            name="eventName"
            placeholder="Event Name"
            value={formData.eventName}
            onChange={handleChange}
            required
          />

          <input
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <input
            name="eventCode"
            placeholder="Event Code"
            value={formData.eventCode}
            onChange={handleChange}
            required
          />

          <label>Event Date</label>

          <input
            type="datetime-local"
            name="eventDate"
            value={formData.eventDate}
            onChange={handleChange}
            required
          />

          <input
            name="venue"
            placeholder="Venue"
            value={formData.venue}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="ticketPrice"
            placeholder="Ticket Price"
            min="0"
            step="0.01"
            value={formData.ticketPrice}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="totalSeats"
            placeholder="Total Seats"
            min="1"
            value={formData.totalSeats}
            onChange={handleChange}
            required
          />

          {/* EVENT IMAGE UPLOAD */}

          <label>Select Event Image</label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageChange}
            required={!editingId}
          />

          {previewUrl && (
            <div style={{ margin: '15px 0' }}>
              <p>Image Preview:</p>

              <img
                src={previewUrl}
                alt="Event Preview"
                style={{
                  width: '100%',
                  maxWidth: '350px',
                  height: '200px',
                  objectFit: 'cover',
                  borderRadius: '12px'
                }}
              />
            </div>
          )}

          {editingId && (
            <p>
              Leave image selection empty to keep the existing image.
            </p>
          )}

          <button type="submit">
            {editingId ? 'Update Event' : 'Create Event'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              style={{ marginTop: '10px' }}
            >
              Cancel Edit
            </button>
          )}

        </form>

        <p>{message}</p>

      </div>

      <h2>Manage Events</h2>

      <div className="events-grid">

        {events.length === 0 ? (
          <p>No events available.</p>
        ) : (
          events.map((event) => (

            <div className="event-card" key={event.id}>

              {event.imageUrl && (
                <img
                  src={`http://localhost:8091${event.imageUrl}`}
                  alt={event.eventName}
                  style={{
                    width: '100%',
                    height: '180px',
                    objectFit: 'cover',
                    borderRadius: '12px',
                    marginBottom: '15px'
                  }}
                />
              )}

              <h3>{event.eventName}</h3>

              <p>Code: {event.eventCode}</p>
              <p>Venue: {event.venue}</p>
              <p>Price: ₹{event.ticketPrice}</p>
              <p>Total Seats: {event.totalSeats}</p>
              <p>Available Seats: {event.availableSeats}</p>

              <button onClick={() => editEvent(event)}>
                Edit Event
              </button>

              <button
                onClick={() => deleteEvent(event.id)}
                style={{ marginLeft: '10px' }}
              >
                Delete Event
              </button>

            </div>

          ))
        )}

      </div>

    </div>
  );
}

export default AdminDashboard;
