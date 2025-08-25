import React from "react";
import FeedbackForm from "./FeedbackForm";
import "./app.css";

export default function App() {
  return (
    <main className="app-shell">
      <h1 className="title">LMS – Training Feedback</h1>
      <p className="subtitle">
        Please share your feedback. Fields marked * are required.
      </p>
      <FeedbackForm />
    </main>
  );
}
