const mongoose = require("mongoose");

// readyState 1 = connected. Until then the API reports 503 so the host
// keeps traffic back and clients know to wait rather than fail.
const healthPayload = (readyState = mongoose.connection.readyState) => {
  const ready = readyState === 1;
  return {
    status: ready ? 200 : 503,
    body: {
      success: ready,
      database: ready ? "connected" : "starting",
      message: ready
        ? "Dhaka Pharmacy API is running"
        : "The server is starting. Try again in a moment.",
      timestamp: new Date(),
    },
  };
};

module.exports = { healthPayload };
