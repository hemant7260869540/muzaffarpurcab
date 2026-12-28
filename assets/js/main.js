/* ==========================================================================
   Muzaffarpurcab — Interactive Booking, Fare Estimator, Route Pre-fill & FAQ
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 0. AI Search & Referral Source Attribution (AIO Analytics)
  const ref = (document.referrer || "").toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const utmSource = (params.get("utm_source") || "").toLowerCase();
  let aiSource = "";
  if (utmSource.includes("chatgpt") || ref.includes("chatgpt.com") || ref.includes("openai.com")) {
    aiSource = "ChatGPT Search";
  } else if (utmSource.includes("perplexity") || ref.includes("perplexity.ai")) {
    aiSource = "Perplexity AI";
  } else if (ref.includes("gemini.google.com") || ref.includes("bard.google.com")) {
    aiSource = "Google Gemini";
  } else if (ref.includes("claude.ai")) {
    aiSource = "Claude AI";
  } else if (ref.includes("copilot.microsoft.com")) {
    aiSource = "Microsoft Copilot";
  }
  if (aiSource) {
    try {
      sessionStorage.setItem("mzf_ai_source", aiSource);
      if (typeof window.gtag === "function") {
        window.gtag("event", "ai_search_referral", { ai_engine: aiSource });
      }
    } catch (_) {}
  }

  // 1-Click Copy Helpline Number
  document.querySelectorAll(".copy-phone-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const num = btn.getAttribute("data-copy") || "9092709597";
      if (navigator.clipboard) {
        navigator.clipboard.writeText(num).then(() => {
          btn.textContent = "Copied!";
          setTimeout(() => (btn.textContent = "Copy"), 1600);
        });
      }
    });
  });

  // 1. Mobile Navigation Toggle
  const menuToggle = document.getElementById("mobileMenuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // 2. Set minimum date to today on travelling date inputs
  const dateInput = document.getElementById("travellingDate");
  if (dateInput) {
    const today = new Date().toISOString().split("T")[0];
    dateInput.setAttribute("min", today);
    if (!dateInput.value) {
      dateInput.value = today;
    }
  }

  // 3. Dynamic Booking Form Behavior by Trip Type + WhatsApp Submission
  const enquiryForm = document.getElementById("cabEnquiryForm");
  const formStatus = document.getElementById("formStatus");

  const dropLocationGroup = document.getElementById("dropLocationGroup");
  const dropLocationInput = document.getElementById("dropLocation");
  const dropLocationLabel = document.getElementById("dropLocationLabel");
  const localPackageGroup = document.getElementById("localPackageGroup");
  const localPackageInput = document.getElementById("localPackage");
  const returnDateGroup = document.getElementById("returnDateGroup");
  const returnDateInput = document.getElementById("returnDate");
  const submitBtn = document.getElementById("bookingSubmitBtn");
  const emailBtn = document.getElementById("bookingEmailBtn");

  function syncFormByTripType() {
    if (!enquiryForm) return;
    const trip =
      enquiryForm.querySelector('input[name="bookingType"]:checked')?.value || "One-Way";

    if (trip === "City Tour") {
      if (dropLocationGroup) dropLocationGroup.style.display = "none";
      if (dropLocationInput) dropLocationInput.required = false;
      if (localPackageGroup) localPackageGroup.style.display = "block";
      if (localPackageInput) localPackageInput.required = true;
      if (returnDateGroup) returnDateGroup.style.display = "none";
      if (returnDateInput) returnDateInput.required = false;
      if (submitBtn) submitBtn.textContent = "Book City Cab on WhatsApp";
    } else if (trip === "Round-Way" || trip === "Outstation") {
      if (dropLocationGroup) dropLocationGroup.style.display = "block";
      if (dropLocationInput) {
        dropLocationInput.required = true;
        dropLocationInput.placeholder =
          trip === "Outstation" ? "e.g. Gaya / Deoghar / Varanasi" : "e.g. Patna / Darbhanga";
      }
      if (dropLocationLabel) {
        dropLocationLabel.innerHTML =
          trip === "Outstation"
            ? 'Destination City <span class="req">*</span>'
            : 'Drop / Tour Destination <span class="req">*</span>';
      }
      if (localPackageGroup) localPackageGroup.style.display = "none";
      if (localPackageInput) localPackageInput.required = false;
      if (returnDateGroup) returnDateGroup.style.display = "block";
      if (returnDateInput) {
        returnDateInput.required = trip === "Round-Way";
        if (dateInput && dateInput.value && !returnDateInput.value) {
          returnDateInput.min = dateInput.value;
        }
      }
      if (submitBtn) {
        submitBtn.textContent =
          trip === "Outstation"
            ? "Book Outstation on WhatsApp"
            : "Book Round-Trip on WhatsApp";
      }
    } else {
      // One-Way
      if (dropLocationGroup) dropLocationGroup.style.display = "block";
      if (dropLocationInput) {
        dropLocationInput.required = true;
        dropLocationInput.placeholder = "e.g. Patna Airport";
      }
      if (dropLocationLabel) {
        dropLocationLabel.innerHTML = 'Drop Location <span class="req">*</span>';
      }
      if (localPackageGroup) localPackageGroup.style.display = "none";
      if (localPackageInput) localPackageInput.required = false;
      if (returnDateGroup) returnDateGroup.style.display = "none";
      if (returnDateInput) returnDateInput.required = false;
      if (submitBtn) submitBtn.textContent = "Book One-Way on WhatsApp";
    }
    if (emailBtn && !emailBtn.disabled) {
      emailBtn.textContent = "Send Booking on Email";
    }
  }

  // Quick-Tap Hub Chips for Pickup & Drop
  document.querySelectorAll(".quick-hub-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const targetId = chip.getAttribute("data-target");
      const val = chip.getAttribute("data-val");
      const input = targetId ? document.getElementById(targetId) : null;
      if (input && val) {
        input.value = val;
        input.focus();
      }
    });
  });

  if (enquiryForm) {
    enquiryForm.querySelectorAll('input[name="bookingType"]').forEach((radio) => {
      radio.addEventListener("change", syncFormByTripType);
    });
    syncFormByTripType();

    enquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const channel = e.submitter?.getAttribute("data-channel") || "whatsapp";

      const fullName = (
        document.getElementById("fullName")?.value ||
        [
          document.getElementById("firstName")?.value || "",
          document.getElementById("lastName")?.value || "",
        ]
          .filter(Boolean)
          .join(" ")
      ).trim();
      const mobile = (document.getElementById("mobile")?.value || "").trim();
      const pickupLocation = (document.getElementById("pickupLocation")?.value || "").trim();
      const dropLocation = (dropLocationInput?.value || "").trim();
      const localPackage = (localPackageInput?.value || "").trim();
      const returnDate = (returnDateInput?.value || "").trim();
      const bookingType =
        enquiryForm.querySelector('input[name="bookingType"]:checked')?.value || "One-Way";
      const travellingDate = document.getElementById("travellingDate")?.value || "";
      const travellingTime = document.getElementById("travellingTime")?.value || "";
      const cabType = document.getElementById("cabType")?.value || "";

      const needsDrop = bookingType !== "City Tour";
      const needsReturn = bookingType === "Round-Way";

      if (
        !fullName ||
        !mobile ||
        !pickupLocation ||
        (needsDrop && !dropLocation) ||
        (needsReturn && !returnDate) ||
        !travellingDate ||
        !cabType
      ) {
        if (formStatus) {
          formStatus.className = "form-status error";
          formStatus.textContent = "Please fill all required fields for your selected trip type.";
        }
        return;
      }

      const detectedAi = (() => {
        try { return sessionStorage.getItem("mzf_ai_source") || ""; } catch (_) { return ""; }
      })();

      const whatsappLines = [
        "*New Cab Booking - Muzaffarpurcab*",
        `Name: ${fullName}`,
        `Mobile: ${mobile}`,
        `Trip Type: ${bookingType}`,
        `Pickup: ${pickupLocation}`,
        bookingType === "City Tour" && localPackage ? `Local Package: ${localPackage}` : null,
        needsDrop && dropLocation ? `Drop: ${dropLocation}` : null,
        `Cab: ${cabType}`,
        `Pickup Date & Time: ${travellingDate} ${travellingTime || ""}`.trim(),
        returnDate && (bookingType === "Round-Way" || bookingType === "Outstation")
          ? `Return Date: ${returnDate}`
          : null,
        detectedAi ? `Source: ${detectedAi}` : null,
      ].filter(Boolean);

      const waUrl = `https://wa.me/919092709597?text=${encodeURIComponent(whatsappLines.join("\n"))}`;

      if (channel === "email") {
        if (!window.location.protocol.startsWith("http")) {
          if (formStatus) {
            formStatus.className = "form-status error";
            formStatus.textContent = "Email booking works on the live website. Please use WhatsApp or Call +91-9092709597.";
          }
          return;
        }

        const originalText = emailBtn ? emailBtn.textContent : "Send Booking on Email";
        if (emailBtn) {
          emailBtn.disabled = true;
          emailBtn.textContent = "Sending Email...";
        }

        try {
          const resp = await fetch("/api/send-booking", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fullName,
              mobile,
              bookingType,
              pickupLocation,
              dropLocation: needsDrop ? dropLocation : "",
              localPackage: bookingType === "City Tour" ? localPackage : "",
              cabType,
              travellingDate,
              travellingTime,
              returnDate: bookingType === "Round-Way" || bookingType === "Outstation" ? returnDate : "",
              aiSource: detectedAi,
            }),
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok || !data.ok) {
            throw new Error(data.error || "Unable to send booking email");
          }

          if (formStatus) {
            formStatus.className = "form-status success";
            formStatus.innerHTML =
              `<strong>Booking Email Sent, ${fullName}!</strong><br>` +
              `<span style="font-weight:400;">Sent to Muzaffarpurcab9597@gmail.com &bull; ${bookingType} &bull; ${cabType} &bull; ${travellingDate} ${travellingTime || ""}</span><br>` +
              `<a href="tel:+919092709597" style="display:inline-block;margin-top:6px;text-decoration:underline;color:#002D5B;font-weight:700;">Call Now (+91-9092709597)</a>`;
          }
        } catch (err) {
          if (formStatus) {
            formStatus.className = "form-status error";
            formStatus.innerHTML =
              `<strong>Email failed to send.</strong> Please book via ` +
              `<a href="${waUrl}" target="_blank" rel="noopener" style="text-decoration:underline;color:#146C2E;font-weight:700;">WhatsApp</a> or ` +
              `<a href="tel:+919092709597" style="text-decoration:underline;color:#002D5B;font-weight:700;">Call +91-9092709597</a>.`;
          }
        } finally {
          if (emailBtn) {
            emailBtn.disabled = false;
            emailBtn.textContent = originalText;
          }
        }
        return;
      }

      if (formStatus) {
        formStatus.className = "form-status success";
        formStatus.innerHTML =
          `<strong>Opening WhatsApp, ${fullName}!</strong><br>` +
          `<span style="font-weight:400;">${bookingType} &bull; ${cabType} &bull; ${travellingDate} ${travellingTime || ""}</span><br>` +
          `<a href="${waUrl}" target="_blank" rel="noopener" style="display:inline-block;margin-top:6px;text-decoration:underline;color:#146C2E;font-weight:700;">Open WhatsApp (+91-9092709597)</a> &bull; ` +
          `<a href="tel:+919092709597" style="text-decoration:underline;color:#002D5B;font-weight:700;">Call Now</a>`;
      }

      window.open(waUrl, "_blank", "noopener");
    });
  }

  // 4. Smart Multi-Mode Fare Calculator (One-Way, Round-Trip, Local)
  const calcRoute = document.getElementById("calcRoute");
  const calcRouteGroup = document.getElementById("calcRouteGroup");
  const calcLocalPkg = document.getElementById("calcLocalPkg");
  const calcLocalGroup = document.getElementById("calcLocalGroup");
  const calcCab = document.getElementById("calcCab");
  const calcTrip = document.getElementById("calcTrip");
  const calcDays = document.getElementById("calcDays");
  const calcDaysGroup = document.getElementById("calcDaysGroup");
  const calcBtn = document.getElementById("calcBookBtn");
  const calcFillBtn = document.getElementById("calcFillFormBtn");
  const fareResultBar = document.getElementById("fareResultBar");
  const farePromptHint = document.getElementById("farePromptHint");
  const farePriceEl = document.getElementById("fareEstimatePrice");
  const fareInfoEl = document.getElementById("fareEstimateInfo");
  const fareBreakEl = document.getElementById("fareEstimateBreakdown");

  const routeDistances = {
    "Patna Airport": 80,
    "Patna City": 75,
    "Darbhanga / Airport": 65,
    "Sitamarhi (Punaura Dham)": 60,
    "Samastipur": 52,
    "Hajipur / Vaishali": 55,
    "Motihari": 82,
    "Begusarai": 115,
    "Chhapra": 115,
    "Bettiah": 125,
    "Raxaul Border": 135,
    "Siwan": 140,
    "Rajgir / Nalanda": 165,
    "Gaya / Bodh Gaya": 185,
    "Bhagalpur": 235,
    "Purnia": 285,
    "Deoghar": 290,
    "Varanasi": 315,
    "Ranchi": 375,
    "Siliguri": 390
  };

  const cabPricing = {
    "Hatchback / Mini Cab (Swift, WagonR)": { rate: 11, bhatta: 300, local: { "4hr": 1200, "8hr": 1750, "12hr": 2350 }, oneWayBase: 575 },
    "Sedan (Dzire, Etios, Amaze)": { rate: 12, bhatta: 300, local: { "4hr": 1350, "8hr": 1950, "12hr": 2700 }, oneWayBase: 600 },
    "SUV / MUV (Ertiga, Scorpio)": { rate: 15, bhatta: 300, local: { "4hr": 1750, "8hr": 2600, "12hr": 3500 }, oneWayBase: 850 },
    "Premium SUV (Innova Crysta)": { rate: 18, bhatta: 400, local: { "4hr": 2200, "8hr": 3200, "12hr": 4300 }, oneWayBase: 1150 },
    "12-Seater Tempo Traveller": { rate: 26, bhatta: 500, local: { "4hr": 4100, "8hr": 5800, "12hr": 7500 }, oneWayBase: 1700 },
    "17-Seater Tempo Traveller": { rate: 30, bhatta: 500, local: { "4hr": 4900, "8hr": 7100, "12hr": 9100 }, oneWayBase: 2000 }
  };

  function updateFareEstimate() {
    if (!calcRoute || !calcCab || !calcTrip || !farePriceEl || !fareInfoEl) return;

    const trip = calcTrip.value;
    const cab = calcCab.value;

    if (calcRouteGroup) calcRouteGroup.style.display = trip === "Local" ? "none" : "block";
    if (calcLocalGroup) calcLocalGroup.style.display = trip === "Local" ? "block" : "none";
    if (calcDaysGroup) calcDaysGroup.style.display = trip === "Round-Trip" ? "block" : "none";

    const hasTarget = trip === "Local" ? Boolean(calcLocalPkg?.value) : Boolean(calcRoute.value);
    if (!trip || !cab || !hasTarget) {
      if (fareResultBar) fareResultBar.style.display = "none";
      if (farePromptHint) farePromptHint.style.display = "block";
      return;
    }

    if (fareResultBar) fareResultBar.style.display = "flex";
    if (farePromptHint) farePromptHint.style.display = "none";

    const cfg = cabPricing[cab] || cabPricing["Sedan (Dzire, Etios, Amaze)"];
    const cabLabel = cab.split(" (")[0];

    let estimatedFare = 0;
    let infoText = "";
    let breakText = "";
    let waMsg = "";

    if (trip === "Local") {
      const pkg = calcLocalPkg?.value || "8hr";
      const pkgLabels = { "4hr": "4 Hrs / 40 Km", "8hr": "8 Hrs / 80 Km", "12hr": "12 Hrs / 120 Km" };
      estimatedFare = cfg.local[pkg] || cfg.local["8hr"];
      infoText = `Muzaffarpur Local City • ${pkgLabels[pkg]} • ${cabLabel}`;
      breakText = `Includes local AC cab & driver • Extra km/hr billed at standard rate • Parking extra`;
      waMsg = `Hello Muzaffarpurcab, I want to book ${cab} for Local City (${pkgLabels[pkg]}). Estimated fare: ₹${estimatedFare}.`;
    } else if (trip === "Round-Trip") {
      const dest = calcRoute.value;
      const km = routeDistances[dest] || 80;
      const days = parseInt(calcDays?.value || "1", 10);
      const billedKm = Math.max(km * 2, days * 250);
      const baseCost = billedKm * cfg.rate;
      const bhattaCost = days * cfg.bhatta;
      estimatedFare = Math.round((baseCost + bhattaCost) / 50) * 50;
      infoText = `Muzaffarpur ↔ ${dest} (${days} Day${days > 1 ? "s" : ""}) • Round-Trip • ${cabLabel}`;
      breakText = `Min ${billedKm} km @ ₹${cfg.rate}/km (₹${baseCost.toLocaleString("en-IN")}) + Driver Bhatta ₹${bhattaCost} • Toll/State tax extra`;
      waMsg = `Hello Muzaffarpurcab, I want to book ${cab} (Round-Trip, ${days} Day(s)) from Muzaffarpur to ${dest}. Estimated fare: ₹${estimatedFare}.`;
    } else {
      const dest = calcRoute.value;
      const km = routeDistances[dest] || 80;
      estimatedFare = Math.round((km * cfg.rate + cfg.oneWayBase) / 50) * 50;
      infoText = `Muzaffarpur → ${dest} (~${km} km) • One-Way Drop • ${cabLabel}`;
      breakText = `Single-side drop fare (no return empty charge) • Highway toll & parking extra as actuals`;
      waMsg = `Hello Muzaffarpurcab, I want to book ${cab} (One-Way) from Muzaffarpur to ${dest}. Estimated fare: ₹${estimatedFare}.`;
    }

    farePriceEl.textContent = `Est. ₹${estimatedFare.toLocaleString("en-IN")}`;
    fareInfoEl.textContent = infoText;
    if (fareBreakEl) fareBreakEl.textContent = breakText;
    if (calcBtn) calcBtn.href = `https://wa.me/919092709597?text=${encodeURIComponent(waMsg)}`;
  }

  if (calcRoute && calcCab && calcTrip) {
    [calcRoute, calcCab, calcTrip, calcDays, calcLocalPkg].forEach((el) => {
      if (el) {
        el.addEventListener("change", updateFareEstimate);
        el.addEventListener("input", updateFareEstimate);
      }
    });
    updateFareEstimate();
  }

  if (calcFillBtn && enquiryForm) {
    calcFillBtn.addEventListener("click", () => {
      const trip = calcTrip?.value || "One-Way";
      const mappedTrip = trip === "Local" ? "City Tour" : trip === "Round-Trip" ? "Round-Way" : "One-Way";
      const radio = enquiryForm.querySelector(`input[name="bookingType"][value="${mappedTrip}"]`);
      if (radio) {
        radio.checked = true;
        syncFormByTripType();
      }
      const pickupInput = document.getElementById("pickupLocation");
      if (pickupInput && !pickupInput.value) pickupInput.value = "Muzaffarpur City / Station";
      if (trip !== "Local" && dropLocationInput && calcRoute) {
        dropLocationInput.value = calcRoute.value;
      }
      const cabSelect = document.getElementById("cabType");
      if (cabSelect && calcCab) {
        const val = calcCab.value;
        if (val.includes("Tempo")) cabSelect.value = "Tempo Traveller (12-26 Seater)";
        else if (val.includes("Innova")) cabSelect.value = "Premium SUV (Innova Crysta)";
        else if (val.includes("SUV")) cabSelect.value = "SUV / MUV (Ertiga, Scorpio)";
        else if (val.includes("Hatchback")) cabSelect.value = "Hatchback / Mini Cab (Swift, WagonR)";
        else cabSelect.value = "Sedan (Dzire, Etios, Amaze)";
      }
      const formEl = document.getElementById("booking-form");
      if (formEl) {
        formEl.scrollIntoView({ behavior: "smooth" });
        formEl.classList.add("highlight-pulse");
        setTimeout(() => formEl.classList.remove("highlight-pulse"), 1400);
      }
    });
  }

  // 5. 1-Click Route Card Pre-fill into Booking Form
  document.querySelectorAll(".select-route-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const drop = btn.getAttribute("data-drop") || "";
      const dropInput = document.getElementById("dropLocation");
      const pickupInput = document.getElementById("pickupLocation");
      const nameInput = document.getElementById("fullName") || document.getElementById("firstName");
      if (pickupInput && !pickupInput.value) {
        pickupInput.value = "Muzaffarpur Railway Station / City";
      }
      if (dropInput && drop) {
        dropInput.value = drop;
      }
      const formEl = document.getElementById("booking-form");
      if (formEl) {
        formEl.scrollIntoView({ behavior: "smooth" });
        formEl.classList.add("highlight-pulse");
        setTimeout(() => formEl.classList.remove("highlight-pulse"), 1400);
      }
      if (nameInput) {
        setTimeout(() => nameInput.focus(), 450);
      }
    });
  });

  // 6. Scroll-to-Top Button & Desktop Floating CTA Visibility
  const scrollBtn = document.createElement("button");
  scrollBtn.className = "scroll-top-btn";
  scrollBtn.type = "button";
  scrollBtn.setAttribute("aria-label", "Scroll to top");
  scrollBtn.textContent = "↑";
  document.body.appendChild(scrollBtn);

  const floatingBar = document.querySelector(".floating-cta-bar");

  function handleScrollVisibility() {
    if (window.scrollY > 320) {
      scrollBtn.classList.add("visible");
      if (floatingBar) floatingBar.classList.add("visible");
    } else {
      scrollBtn.classList.remove("visible");
      if (floatingBar) floatingBar.classList.remove("visible");
    }
  }

  window.addEventListener("scroll", handleScrollVisibility);
  handleScrollVisibility();

  scrollBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 6. FAQ Accordion
  const faqButtons = document.querySelectorAll(".faq-question");
  faqButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      if (!item) return;
      const isOpen = item.classList.toggle("open");
      const icon = btn.querySelector(".faq-icon");
      if (icon) {
        icon.textContent = isOpen ? "−" : "+";
      }
    });
  });
});
