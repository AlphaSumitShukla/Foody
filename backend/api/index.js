const app = require('../src/app');
const { connectDB } = require('../src/config/mongo');

module.exports = async (req, res) => {
  try {
    await connectDB();
    return app(req, res);
  } catch (error) {
    console.error('[Vercel Backend API] Request initialization error:', error);
    res.setHeader('Content-Type', 'application/json');
    return res.status(500).json({
      success: false,
      message: 'Backend initialization error'
    });
  }
};
