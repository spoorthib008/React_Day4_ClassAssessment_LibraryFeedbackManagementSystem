import React, { useEffect, useMemo, useState } from "react";

const nameRegex = /^[A-Za-z ]+$/;               // alphabets + spaces
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phoneRegex = /^\d{10}$/;                   // optional, but if present => 10 digits
const MIN_MSG = 20;
const MAX_MSG = 250;

export default function FeedbackForm() {
  // form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");       // optional
  const [rating, setRating] = useState("");     // "1"..."5"
  const [message, setMessage] = useState("");

  // UX state
  const [touched, setTouched] = useState({
    name: false, email: false, phone: false, rating: false, message: false,
  });
  const [errors, setErrors] = useState({
    name: "", email: "", phone: "", rating: "", message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // --------- validators ----------
  const validateName = (v) => {
    const value = v.trim();
    if (!value) return "Name is required";
    if (!nameRegex.test(value)) return "Name can contain only letters and spaces";
    return "";
  };

  const validateEmail = (v) => {
    const value = v.trim();
    if (!value) return "Email is required";
    if (!emailRegex.test(value)) return "Enter a valid email (e.g., name@example.com)";
    return "";
  };

  const validatePhone = (v) => {
    const value = v.trim();
    if (!value) return ""; // optional
    if (!phoneRegex.test(value)) return "Phone must be exactly 10 digits";
    return "";
  };

  const validateRating = (v) => {
    if (!v) return "Rating is required";
    const n = Number(v);
    if (Number.isNaN(n) || n < 1 || n > 5) return "Rating must be between 1 and 5";
    return "";
  };

  const validateMessage = (v) => {
    const value = v.trim();
    if (!value) return "Feedback message is required";
    if (value.length < MIN_MSG) return `Message must be at least ${MIN_MSG} characters`;
    if (value.length > MAX_MSG) return `Message must be at most ${MAX_MSG} characters`;
    return "";
  };

  const validateAll = (state = { name, email, phone, rating, message }) => ({
    name: validateName(state.name),
    email: validateEmail(state.email),
    phone: validatePhone(state.phone),
    rating: validateRating(state.rating),
    message: validateMessage(state.message),
  });

  // real-time validation (only after a field is touched)
  useEffect(() => {
    const newErrors = { ...errors };
    if (touched.name) newErrors.name = validateName(name);
    if (touched.email) newErrors.email = validateEmail(email);
    if (touched.phone) newErrors.phone = validatePhone(phone);
    if (touched.rating) newErrors.rating = validateRating(rating);
    if (touched.message) newErrors.message = validateMessage(message);
    setErrors(newErrors);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, email, phone, rating, message]);

  const charCount = message.trim().length;

  const isFormValid = useMemo(() => {
    const e = validateAll();
    const noErrors = Object.values(e).every((x) => !x);
    const requiredFilled =
      name.trim() && email.trim() && rating && message.trim();
    return noErrors && Boolean(requiredFilled);
  }, [name, email, rating, message, phone]);

  const markAllTouched = () => {
    setTouched({ name: true, email: true, phone: true, rating: true, message: true });
  };

  const handleBlur = (field) => () => {
    setTouched((t) => ({ ...t, [field]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    markAllTouched();
    const currentErrors = validateAll();
    setErrors(currentErrors);

    const hasErrors = Object.values(currentErrors).some(Boolean);
    if (hasErrors) return;

    // Fake API submit (replace with your endpoint)
    try {
      setIsSubmitting(true);
      const payload = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
        rating: Number(rating),
        message: message.trim(),
        submittedAt: new Date().toISOString(),
      };
      // Simulate request
      await new Promise((r) => setTimeout(r, 800));
      console.log("Submitted:", payload);
      setSubmitted(true);

      // reset (keep name/email if you prefer)
      setName("");
      setEmail("");
      setPhone("");
      setRating("");
      setMessage("");
      setTouched({ name: false, email: false, phone: false, rating: false, message: false });
      setErrors({ name: "", email: "", phone: "", rating: "", message: "" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="card" noValidate onSubmit={handleSubmit}>
      {submitted && (
        <div className="toast" role="status" aria-live="polite">
          ✅ Thanks! Your feedback has been recorded.
        </div>
      )}

      {/* Name */}
      <div className="field">
        <label htmlFor="name">Name *</label>
        <input
          id="name"
          type="text"
          value={name}
          placeholder="e.g., Asha Patel"
          onChange={(e) => setName(e.target.value)}
          onBlur={handleBlur("name")}
          aria-invalid={Boolean(errors.name)}
          aria-describedby="name-err"
        />
        {touched.name && errors.name && (
          <p id="name-err" className="error" role="alert">{errors.name}</p>
        )}
      </div>

      {/* Email */}
      <div className="field">
        <label htmlFor="email">Email *</label>
        <input
          id="email"
          type="email"
          value={email}
          placeholder="name@example.com"
          onChange={(e) => setEmail(e.target.value)}
          onBlur={handleBlur("email")}
          aria-invalid={Boolean(errors.email)}
          aria-describedby="email-err"
        />
        {touched.email && errors.email && (
          <p id="email-err" className="error" role="alert">{errors.email}</p>
        )}
      </div>

      {/* Phone (optional) */}
      <div className="field">
        <label htmlFor="phone">Phone (optional)</label>
        <input
          id="phone"
          type="tel"
          value={phone}
          placeholder="10-digit number"
          onChange={(e) => setPhone(e.target.value)}
          onBlur={handleBlur("phone")}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby="phone-err"
          inputMode="numeric"
          pattern="\d{10}"
        />
        {touched.phone && errors.phone && (
          <p id="phone-err" className="error" role="alert">{errors.phone}</p>
        )}
      </div>

      {/* Rating */}
      <div className="field">
        <label>Rating *</label>
        <div className="rating-row" onBlur={handleBlur("rating")}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="rating-option">
              <input
                type="radio"
                name="rating"
                value={n}
                checked={String(rating) === String(n)}
                onChange={(e) => setRating(e.target.value)}
              />
              {n}
            </label>
          ))}
        </div>
        {touched.rating && errors.rating && (
          <p className="error" role="alert">{errors.rating}</p>
        )}
      </div>

      {/* Message */}
      <div className="field">
        <label htmlFor="message">Feedback Message *</label>
        <textarea
          id="message"
          value={message}
          placeholder="Your feedback (20–250 characters)…"
          onChange={(e) => setMessage(e.target.value)}
          onBlur={handleBlur("message")}
          aria-invalid={Boolean(errors.message)}
          aria-describedby="msg-err msg-count"
          rows={6}
          maxLength={300} // soft cap, we still validate at 250
        />
        <div className="helper-row">
          <span
            id="msg-count"
            className={`counter ${charCount > MAX_MSG ? "over" : ""}`}
            aria-live="polite"
          >
            {charCount}/{MAX_MSG}
          </span>
        </div>
        {touched.message && errors.message && (
          <p id="msg-err" className="error" role="alert">{errors.message}</p>
        )}
      </div>

      <button type="submit" disabled={!isFormValid || isSubmitting}>
        {isSubmitting ? "Submitting…" : "Submit Feedback"}
      </button>
    </form>
  );
}
