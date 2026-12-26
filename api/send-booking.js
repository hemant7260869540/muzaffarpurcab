export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing RESEND_API_KEY environment variable" });
  }

  try {
    const rawBody = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const {
      fullName = "",
      mobile = "",
      bookingType = "One-Way",
      pickupLocation = "",
      dropLocation = "",
      localPackage = "",
      cabType = "",
      travellingDate = "",
      travellingTime = "",
      returnDate = "",
      aiSource = "",
    } = rawBody;

    if (!fullName || !mobile || !pickupLocation || !travellingDate || !cabType) {
      return res.status(400).json({ error: "Missing required booking fields" });
    }

    const fromEmail = process.env.RESEND_FROM_EMAIL || "Muzaffarpurcab <onboarding@resend.dev>";
    const toEmail = (process.env.BOOKING_TO_EMAIL || "muzaffarpurcab9597@gmail.com").trim().toLowerCase();

    const htmlBody = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2dada;border-top:4px solid #FF0000;border-radius:6px;padding:20px;">
        <h2 style="color:#002D5B;margin-top:0;">New Cab Booking Enquiry — Muzaffarpurcab</h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Customer Name</strong></td><td style="padding:8px;border:1px solid #eee;">${escapeHtml(fullName)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Mobile</strong></td><td style="padding:8px;border:1px solid #eee;"><a href="tel:${escapeHtml(mobile)}">${escapeHtml(mobile)}</a></td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Trip Type</strong></td><td style="padding:8px;border:1px solid #eee;">${escapeHtml(bookingType)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Pickup Location</strong></td><td style="padding:8px;border:1px solid #eee;">${escapeHtml(pickupLocation)}</td></tr>
          ${localPackage ? `<tr><td style="padding:8px;border:1px solid #eee;"><strong>Local Package</strong></td><td style="padding:8px;border:1px solid #eee;">${escapeHtml(localPackage)}</td></tr>` : ""}
          ${dropLocation ? `<tr><td style="padding:8px;border:1px solid #eee;"><strong>Drop / Destination</strong></td><td style="padding:8px;border:1px solid #eee;">${escapeHtml(dropLocation)}</td></tr>` : ""}
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Cab Type</strong></td><td style="padding:8px;border:1px solid #eee;">${escapeHtml(cabType)}</td></tr>
          <tr><td style="padding:8px;border:1px solid #eee;"><strong>Pickup Date &amp; Time</strong></td><td style="padding:8px;border:1px solid #eee;">${escapeHtml(travellingDate)} ${escapeHtml(travellingTime)}</td></tr>
          ${returnDate ? `<tr><td style="padding:8px;border:1px solid #eee;"><strong>Return Date</strong></td><td style="padding:8px;border:1px solid #eee;">${escapeHtml(returnDate)}</td></tr>` : ""}
          ${aiSource ? `<tr><td style="padding:8px;border:1px solid #eee;"><strong>Traffic Source</strong></td><td style="padding:8px;border:1px solid #eee;">${escapeHtml(aiSource)}</td></tr>` : ""}
        </table>
      </div>
    `;

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `New ${bookingType} Cab Booking: ${fullName} (${mobile})`,
        html: htmlBody,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data?.message || "Failed to send email", details: data });
    }

    return res.status(200).json({ ok: true, id: data.id });
  } catch (err) {
    return res.status(500).json({ error: "Server error sending booking email" });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
