const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Booking = require('../models/Booking');
const Tour = require('../models/Tour');
const Contact = require('../models/Contact');
const Testimonial = require('../models/Testimonial');

// Register admin
exports.register = async (req, res, next) => {
  try {
    const { username, password, email } = req.body;

    // Check if admin exists
    const existingAdmin = await Admin.findOne({ where: { username } });
    if (existingAdmin) {
      return res.status(409).json({ error: 'Username already exists' });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    const admin = await Admin.create({
      username,
      password_hash,
      email,
    });

    res.status(201).json({
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    });
  } catch (error) {
    next(error);
  }
};

// Login admin
exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    const admin = await Admin.findOne({ where: { username } });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, admin.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: admin.role },
      process.env.JWT_SECRET || 'your_secret_key',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get admin profile
exports.getProfile = async (req, res, next) => {
  try {
    const admin = await Admin.findByPk(req.admin.id, {
      attributes: ['id', 'username', 'email', 'role', 'created_at'],
    });
    res.json(admin);
  } catch (error) {
    next(error);
  }
};

// Get dashboard analytics
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [bookings, tours, contacts, testimonials] = await Promise.all([
      Booking.findAll(),
      Tour.findAll(),
      Contact.findAll(),
      Testimonial.findAll({ where: { approved: true } }),
    ]);

    // Calculate revenue
    const totalRevenue = bookings.reduce((sum, b) => {
      return sum + (parseFloat(b.total_price) || 0);
    }, 0);

    // Booking status breakdown
    const bookingStatus = {
      pending: bookings.filter(b => b.status === 'pending').length,
      confirmed: bookings.filter(b => b.status === 'confirmed').length,
      completed: bookings.filter(b => b.status === 'completed').length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
    };

    // Revenue by month (last 6 months)
    const now = new Date();
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleString('default', { month: 'short' });
      const monthBookings = bookings.filter(b => {
        const bookingDate = new Date(b.created_at);
        return bookingDate.getMonth() === date.getMonth() && 
               bookingDate.getFullYear() === date.getFullYear();
      });
      const revenue = monthBookings.reduce((sum, b) => sum + (parseFloat(b.total_price) || 0), 0);
      monthlyRevenue.push({ month: monthName, revenue });
    }

    // Bookings by month (last 6 months)
    const monthlyBookings = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleString('default', { month: 'short' });
      const count = bookings.filter(b => {
        const bookingDate = new Date(b.created_at);
        return bookingDate.getMonth() === date.getMonth() && 
               bookingDate.getFullYear() === date.getFullYear();
      }).length;
      monthlyBookings.push({ month: monthName, count });
    }

    // Revenue by tour
    const revenueByTour = {};
    bookings.forEach(booking => {
      const tourId = booking.tour_id;
      if (!revenueByTour[tourId]) {
        revenueByTour[tourId] = { tour_id: tourId, revenue: 0, count: 0 };
      }
      revenueByTour[tourId].revenue += parseFloat(booking.total_price) || 0;
      revenueByTour[tourId].count += 1;
    });

    const tourRevenueData = await Promise.all(
      Object.values(revenueByTour).map(async (data) => {
        const tour = await Tour.findByPk(data.tour_id);
        return {
          tour: tour ? tour.title : 'Unknown',
          revenue: data.revenue,
          count: data.count,
        };
      })
    );

    // Recent bookings (last 10)
    const recentBookings = bookings
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 10)
      .map(async (booking) => {
        const tour = await Tour.findByPk(booking.tour_id);
        return {
          id: booking.id,
          tour: tour ? tour.title : 'Unknown',
          guest: booking.user_name,
          date: booking.booking_date,
          status: booking.status,
          revenue: parseFloat(booking.total_price) || 0,
        };
      });

    res.json({
      overview: {
        totalBookings: bookings.length,
        activeTours: tours.length,
        totalRevenue,
        totalMessages: contacts.length,
        approvedTestimonials: testimonials.length,
      },
      bookingStatus,
      monthlyRevenue,
      monthlyBookings,
      tourRevenue: tourRevenueData,
      recentBookings: await Promise.all(recentBookings),
    });
  } catch (error) {
    next(error);
  }
};
