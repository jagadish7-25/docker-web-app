import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import BookAppointment from '../pages/BookAppointment';
import api from '../api';

jest.mock('../api');

const renderWithRouter = (component) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('BookAppointment', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({
      data: [
        { id: 1, name: 'Teeth Whitening', price: 3000 },
        { id: 2, name: 'Root Canal', price: 4000 },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the appointment form', () => {
    renderWithRouter(<BookAppointment />);
    expect(screen.getByText(/Book an Appointment/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/First Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Last Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone/i)).toBeInTheDocument();
  });

  it('submits the form successfully', async () => {
    api.post.mockResolvedValue({
      data: { message: 'Appointment booked successfully!' },
    });

    renderWithRouter(<BookAppointment />);

    fireEvent.change(screen.getByLabelText(/First Name/i), {
      target: { value: 'John' },
    });
    fireEvent.change(screen.getByLabelText(/Last Name/i), {
      target: { value: 'Doe' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'john@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Phone/i), {
      target: { value: '+91-9876543210' },
    });
    fireEvent.change(screen.getByLabelText(/Preferred Date/i), {
      target: { value: '2024-12-25' },
    });
    fireEvent.change(screen.getByLabelText(/Preferred Time/i), {
      target: { value: '10:00' },
    });

    fireEvent.click(screen.getByText(/Confirm Appointment/i));

    await waitFor(() => {
      expect(screen.getByText(/Appointment booked successfully/i)).toBeInTheDocument();
    });
  });

  it('shows error for invalid email', async () => {
    api.post.mockRejectedValue({
      response: { data: { error: 'Valid email is required' } },
    });

    renderWithRouter(<BookAppointment />);

    // Fill form with invalid email
    fireEvent.change(screen.getByLabelText(/First Name/i), {
      target: { value: 'John' },
    });
    fireEvent.change(screen.getByLabelText(/Last Name/i), {
      target: { value: 'Doe' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), {
      target: { value: 'invalid' },
    });
    fireEvent.change(screen.getByLabelText(/Phone/i), {
      target: { value: '+91-9876543210' },
    });

    fireEvent.click(screen.getByText(/Confirm Appointment/i));

    await waitFor(() => {
      expect(screen.getByText(/Failed to book appointment/i)).toBeInTheDocument();
    });
  });
});
