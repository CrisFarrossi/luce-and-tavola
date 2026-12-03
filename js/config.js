/* Luce & Tavola: restaurant settings (demo content).
   Edit hours, contact placeholders and reservation rules here; the page reads everything from this object.
   day: 0 = Sunday … 6 = Saturday. Times are 24-hour "HH:MM". */
window.LT_CONFIG = {
  hours: [
    { day: 0, open: "16:30", close: "21:30" },
    { day: 1, closed: true },
    { day: 2, open: "17:00", close: "22:00" },
    { day: 3, open: "17:00", close: "22:00" },
    { day: 4, open: "17:00", close: "22:00" },
    { day: 5, open: "17:00", close: "23:00" },
    { day: 6, open: "17:00", close: "23:00" }
  ],
  lastSeatingMinutesBeforeClose: 30,
  slotMinutes: 15,
  sameDayLeadMinutes: 30,
  maxGuests: 8,
  bookingWindowDays: 60,
  city: "Charleston, South Carolina",
  phoneDisplay: "(843) 555-0147",
  email: "reservations@example.com"
};
