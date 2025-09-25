const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory seats data
// seatId -> { status, lockedBy, lockTimer }
let seats = {};
const TOTAL_SEATS = 10;

// Initialize seats
for (let i = 1; i <= TOTAL_SEATS; i++) {
  seats[i] = { status: "available", lockedBy: null, lockTimer: null };
}

// ✅ GET all seats
app.get('/seats', (req, res) => {
  res.status(200).json(seats);
});

// ✅ POST lock a seat
app.post('/lock/:id', (req, res) => {
  const seatId = req.params.id;

  if (!seats[seatId]) {
    return res.status(404).json({ message: `Seat ${seatId} does not exist` });
  }

  if (seats[seatId].status === "booked") {
    return res.status(400).json({ message: `Seat ${seatId} is already booked` });
  }

  if (seats[seatId].status === "locked") {
    return res.status(400).json({ message: `Seat ${seatId} is already locked` });
  }

  // Lock seat
  seats[seatId].status = "locked";
  seats[seatId].lockedBy = "user"; // In real apps, user info would come from auth
  // Auto unlock after 1 min
  seats[seatId].lockTimer = setTimeout(() => {
    if (seats[seatId].status === "locked") {
      seats[seatId].status = "available";
      seats[seatId].lockedBy = null;
      seats[seatId].lockTimer = null;
      console.log(`Lock expired for seat ${seatId}`);
    }
  }, 60000);

  res.status(200).json({
    message: `Seat ${seatId} locked successfully. Confirm within 1 minute.`,
  });
});

// ✅ POST confirm a seat
app.post('/confirm/:id', (req, res) => {
  const seatId = req.params.id;

  if (!seats[seatId]) {
    return res.status(404).json({ message: `Seat ${seatId} does not exist` });
  }

  if (seats[seatId].status !== "locked") {
    return res.status(400).json({ message: "Seat is not locked and cannot be booked" });
  }

  // Confirm booking
  clearTimeout(seats[seatId].lockTimer);
  seats[seatId].status = "booked";
  seats[seatId].lockedBy = null;
  seats[seatId].lockTimer = null;

  res.status(200).json({
    message: `Seat ${seatId} booked successfully!`
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
