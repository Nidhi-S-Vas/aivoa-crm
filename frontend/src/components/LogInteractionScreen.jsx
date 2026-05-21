import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateField, fillFromAI, resetForm } from "../store/interactionSlice";
import { addMessage, setLoading } from "../store/chatSlice";
import ChatPanel from "./ChatPanel";

export default function LogInteractionScreen() {
  const dispatch = useDispatch();
  const form = useSelector((state) => state.interaction);

  const handleFieldChange = (field, value) => {
    dispatch(updateField({ field, value }));
  };

  const handleReset = () => {
    dispatch(resetForm());
  };

  return (
    <div className="screen-container">
      <div className="form-panel">
        <div className="panel-header">
          <h2 className="panel-title">Log HCP Interaction</h2>
          <button className="reset-btn" onClick={handleReset}>
            New Interaction
          </button>
        </div>

        <div className="form-scroll">
          <section className="form-section">
            <h3 className="section-title">Interaction Details</h3>
            <div className="field-row">
              <div className="field-group">
                <label className="field-label">HCP Name</label>
                <input
                  className="field-input"
                  type="text"
                  placeholder="Search or select HCP..."
                  value={form.hcp_name}
                  onChange={(e) => handleFieldChange("hcp_name", e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Interaction Type</label>
                <select
                  className="field-input"
                  value={form.interaction_type}
                  onChange={(e) => handleFieldChange("interaction_type", e.target.value)}
                >
                  <option>Meeting</option>
                  <option>Call</option>
                  <option>Email</option>
                  <option>Conference</option>
                </select>
              </div>
            </div>

            <div className="field-row">
              <div className="field-group">
                <label className="field-label">Date</label>
                <input
                  className="field-input"
                  type="date"
                  value={form.date}
                  onChange={(e) => handleFieldChange("date", e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">Time</label>
                <input
                  className="field-input"
                  type="time"
                  value={form.time}
                  onChange={(e) => handleFieldChange("time", e.target.value)}
                />
              </div>
            </div>

            <div className="field-group full-width">
              <label className="field-label">Attendees</label>
              <input
                className="field-input"
                type="text"
                placeholder="Enter names or search..."
                value={form.attendees}
                onChange={(e) => handleFieldChange("attendees", e.target.value)}
              />
            </div>

            <div className="field-group full-width">
              <label className="field-label">Topics Discussed</label>
              <textarea
                className="field-textarea"
                placeholder="Enter key discussion points..."
                value={form.topics_discussed}
                onChange={(e) => handleFieldChange("topics_discussed", e.target.value)}
                rows={3}
              />
            </div>
          </section>

          <section className="form-section">
            <h3 className="section-title">Materials & Samples</h3>
            <div className="field-group full-width">
              <label className="field-label">Materials Shared</label>
              <input
                className="field-input"
                type="text"
                placeholder="Brochures, clinical data, etc."
                value={form.materials_shared}
                onChange={(e) => handleFieldChange("materials_shared", e.target.value)}
              />
            </div>
            <div className="field-group full-width">
              <label className="field-label">Samples Distributed</label>
              <input
                className="field-input"
                type="text"
                placeholder="Product samples given..."
                value={form.samples_distributed}
                onChange={(e) => handleFieldChange("samples_distributed", e.target.value)}
              />
            </div>
          </section>

          <section className="form-section">
            <h3 className="section-title">Sentiment & Outcomes</h3>
            <div className="field-group full-width">
              <label className="field-label">Observed / Inferred HCP Sentiment</label>
              <div className="sentiment-row">
                {["Positive", "Neutral", "Negative"].map((s) => (
                  <label key={s} className={`sentiment-option ${form.sentiment === s ? "active " + s.toLowerCase() : ""}`}>
                    <input
                      type="radio"
                      name="sentiment"
                      value={s}
                      checked={form.sentiment === s}
                      onChange={() => handleFieldChange("sentiment", s)}
                    />
                    <span className={`sentiment-dot ${s.toLowerCase()}`} />
                    {s}
                  </label>
                ))}
              </div>
            </div>

            <div className="field-group full-width">
              <label className="field-label">Outcomes</label>
              <textarea
                className="field-textarea"
                placeholder="Key outcomes or agreements..."
                value={form.outcomes}
                onChange={(e) => handleFieldChange("outcomes", e.target.value)}
                rows={2}
              />
            </div>

            <div className="field-group full-width">
              <label className="field-label">Follow-up Actions</label>
              <textarea
                className="field-textarea"
                placeholder="Next steps or follow-up tasks..."
                value={form.follow_up_actions}
                onChange={(e) => handleFieldChange("follow_up_actions", e.target.value)}
                rows={2}
              />
            </div>
          </section>
        </div>
      </div>

      <ChatPanel onFillForm={(data) => dispatch(fillFromAI(data))} />
    </div>
  );
}