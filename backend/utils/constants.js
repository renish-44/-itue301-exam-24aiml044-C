// Fixed 30-minute clinic appointment slots available for booking
const ALLOWED_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

// Ordered forward-only progression of an active appointment's clinical status
const STATUS_FLOW = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
];

module.exports = {
  ALLOWED_SLOTS,
  STATUS_FLOW,
};
