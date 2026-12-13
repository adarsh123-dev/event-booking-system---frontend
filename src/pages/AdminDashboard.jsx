
import { useEffect, useState } from 'react';
import api from '../api/axiosConfig';

const BACKEND_URL =
  'https://event-booking-system-backend-5hkn.onrender.com';

const emptyForm = {
  eventName: '',
  description: '',
  eventCode: '',
  category: '',
  eventDate: '',
  venue: '',
  ticketPrice: '',
  totalSeats: ''
};

function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const [seatsToAdd, setSeatsToAdd] = useState({});

  const [fetching, setFetching] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [addingSeatsId, setAddingSeatsId] = useState(null);

  // Image preview
  useEffect(() => {
    if (!imageFile) return;

    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const showMessage = (text, type = 'error') => {
    setMessage(text);
    setMessageType(type);
  };

  // Fetch events
  const fetchEvents = async () => {
    try {
      setFetching(true);

      const response = await api.get('/events');

      if (!Array.isArray(response.data)) {
        throw new Error('Invalid event data received.');
      }

      setEvents(response.data);
      return true;

    } catch (error) {
      showMessage(
        error.response?.data?.message ||
        error.message ||
        'Unable to load events.'
      );

      return false;

    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setMessage('');
    setMessageType('');
  };

  // Image validation
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif'
    ];

    if (!allowedTypes.includes(file.type)) {
      showMessage('Please select a JPG, PNG, WEBP, or GIF image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage('Image size must be below 5 MB.');
      e.target.value = '';
      return;
    }

    setImageFile(file);
    setMessage('');
    setMessageType('');
  };

  // Reset form
  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setImageFile(null);
    setPreviewUrl('');

    const fileInput = document.getElementById('eventImage');

    if (fileInput) {
      fileInput.value = '';
    }
  };

  // Validate event form
  const validateEvent = () => {
    if (!formData.eventName.trim()) {
      return 'Event name is required.';
    }

    if (!formData.description.trim()) {
      return 'Event description is required.';
    }

    if (!formData.eventCode.trim()) {
      return 'Event code is required.';
    }

    if (!formData.category.trim()) {
      return 'Event category is required.';
    }

    if (!formData.eventDate) {
      return 'Please select an event date.';
    }

    if (new Date(formData.eventDate) <= new Date()) {
      return 'Event date must be in the future.';
    }

    if (!formData.venue.trim()) {
      return 'Event venue is required.';
    }

    if (
      formData.ticketPrice === '' ||
      !Number.isFinite(Number(formData.ticketPrice)) ||
      Number(formData.ticketPrice) < 0
    ) {
      return 'Please enter a valid ticket price.';
    }

    if (
      formData.totalSeats === '' ||
      !Number.isInteger(Number(formData.totalSeats)) ||
      Number(formData.totalSeats) < 1
    ) {
      return 'Total seats must be a positive whole number.';
    }

    if (!editingId && !imageFile) {
      return 'Please select an event image.';
    }

    return '';
  };

  // Create or update event
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    setMessage('');
    setMessageType('');

    const validationError = validateEvent();

    if (validationError) {
      showMessage(validationError);
      return;
    }

    const eventData = {
      ...formData,
      eventName: formData.eventName.trim(),
      description: formData.description.trim(),
      eventCode: formData.eventCode.trim(),
      category: formData.category.trim(),
      venue: formData.venue.trim(),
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
      setSaving(true);

      if (editingId) {
        await api.put(
          `/events/${editingId}/with-image`,
          formDataToSend
        );

        showMessage('Event updated successfully!', 'success');

      } else {
        await api.post(
          '/events/with-image',
          formDataToSend
        );

        showMessage('Event created successfully!', 'success');
      }

      resetForm();
      await fetchEvents();

    } catch (error) {
      showMessage(
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Unable to save event. Please try again.'
      );

    } finally {
      setSaving(false);
    }
  };

  // Edit event
  const editEvent = (event) => {
    if (saving || deletingId !== null) return;

    setEditingId(event.id);

    setFormData({
      eventName: event.eventName || '',
      description: event.description || '',
      eventCode: event.eventCode || '',
      category: event.category || '',
      eventDate: event.eventDate?.slice(0, 16) || '',
      venue: event.venue || '',
      ticketPrice: event.ticketPrice ?? '',
      totalSeats: event.totalSeats ?? ''
    });

    setImageFile(null);

    setPreviewUrl(
      event.imageUrl
        ? `${BACKEND_URL}${event.imageUrl}`
        : ''
    );

    setMessage('');
    setMessageType('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Delete event
  const deleteEvent = async (id) => {
    if (deletingId !== null || saving) return;

    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      setDeletingId(id);
      setMessage('');
      setMessageType('');

      await api.delete(`/events/${id}`);

      showMessage('Event deleted successfully!', 'success');

      if (editingId === id) {
        resetForm();
      }

      await fetchEvents();

    } catch (error) {
      showMessage(
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Unable to delete event.'
      );

    } finally {
      setDeletingId(null);
    }
  };

  // Add seats validation and API
  const handleAddSeats = async (eventId) => {
    if (addingSeatsId !== null) return;

    const seatsValue = seatsToAdd[eventId];

    if (
      seatsValue === '' ||
      seatsValue === undefined ||
      !Number.isInteger(Number(seatsValue)) ||
      Number(seatsValue) <= 0
    ) {
      showMessage('Please enter a valid positive number of seats.');
      return;
    }

    const seats = Number(seatsValue);

    try {
      setAddingSeatsId(eventId);
      setMessage('');
      setMessageType('');

      await api.post(`/events/${eventId}/add-seats`, {
        seats
      });

      showMessage(`${seats} seats added successfully!`, 'success');

      setSeatsToAdd((prev) => ({
        ...prev,
        [eventId]: ''
      }));

      await fetchEvents();

    } catch (error) {
      showMessage(
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Unable to add seats.'
      );

    } finally {
      setAddingSeatsId(null);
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
            maxLength="150"
            required
            disabled={saving}
          />

          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            maxLength="2000"
            required
            disabled={saving}
          />

          <input
            name="eventCode"
            placeholder="Event Code"
            value={formData.eventCode}
            onChange={handleChange}
            required
            disabled={saving}
          />

          <input
            name="category"
            placeholder="Category (e.g. Technology, Music, Sports)"
            value={formData.category}
            onChange={handleChange}
            required
            disabled={saving}
          />

          <label htmlFor="eventDate">Event Date</label>

          <input
            id="eventDate"
            type="datetime-local"
            name="eventDate"
            value={formData.eventDate}
            onChange={handleChange}
            required
            disabled={saving}
          />

          <input
            name="venue"
            placeholder="Venue"
            value={formData.venue}
            onChange={handleChange}
            required
            disabled={saving}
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
            disabled={saving}
          />

          <input
            type="number"
            name="totalSeats"
            placeholder="Total Seats"
            min="1"
            step="1"
            value={formData.totalSeats}
            onChange={handleChange}
            required
            disabled={saving}
          />

          <label htmlFor="eventImage">Select Event Image</label>

          <input
            id="eventImage"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleImageChange}
            required={!editingId}
            disabled={saving}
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

          <button type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Event'
                : 'Create Event'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              disabled={saving}
              style={{ marginTop: '10px' }}
            >
              Cancel Edit
            </button>
          )}

        </form>

        {message && (
          <p className={`admin-message ${messageType}`}>
            {message}
          </p>
        )}

      </div>

      <h2>Manage Events</h2>

      {fetching ? (
        <p>Loading events...</p>
      ) : events.length === 0 ? (
        <p>No events available.</p>
      ) : (

        <div className="events-grid">

          {events.map((event) => (

            <div className="event-card" key={event.id}>

              {event.imageUrl && (
                <img
                  src={`${BACKEND_URL}${event.imageUrl}`}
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
              <p>Category: {event.category}</p>
              <p>Venue: {event.venue}</p>
              <p>Price: ₹{event.ticketPrice}</p>
              <p>Total Seats: {event.totalSeats}</p>
              <p>Available Seats: {event.availableSeats}</p>

              <div style={{
                marginTop: '15px',
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '10px'
              }}>

                <h4>Add More Seats</h4>

                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="Enter number of seats"
                  value={seatsToAdd[event.id] || ''}
                  onChange={(e) => {
                    setSeatsToAdd((prev) => ({
                      ...prev,
                      [event.id]: e.target.value
                    }));
                  }}
                  disabled={addingSeatsId !== null}
                />

                <button
                  type="button"
                  onClick={() => handleAddSeats(event.id)}
                  disabled={addingSeatsId !== null}
                >
                  {addingSeatsId === event.id
                    ? 'Adding Seats...'
                    : 'Add Seats'}
                </button>

              </div>

              <button
                onClick={() => editEvent(event)}
                disabled={saving || deletingId !== null}
                style={{ marginTop: '12px' }}
              >
                Edit Event
              </button>

              <button
                onClick={() => deleteEvent(event.id)}
                disabled={deletingId !== null || saving}
                style={{ marginLeft: '10px' }}
              >
                {deletingId === event.id
                  ? 'Deleting...'
                  : 'Delete Event'}
              </button>

            </div>

          ))}

        </div>
      )}

    </div>
  );
}

export default AdminDashboard;
