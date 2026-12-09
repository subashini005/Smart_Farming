import { useState } from "react";
import axios from "axios";
import { nodeApiBase } from "../config";
import { useLanguage } from "../LanguageContext";

const API = nodeApiBase;
const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  website: "",
};

export default function Contact() {
  const { t } = useLanguage();
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submitMessage = async (event) => {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");
    try {
      await axios.post(`${API}/contact`, form);
      setSent(true);
      setForm(INITIAL_FORM);
    } catch (requestError) {
      setError(
        requestError.response?.status === 429
          ? t("contactTooManyRequests")
          : t("contactSendFailed"),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div className="contact-orbit" aria-hidden="true">
          <span>AGRI</span>
          <i className="bx bx-leaf" />
        </div>
        <p className="contact-eyebrow"><span />{t("contactEyebrow")}</p>
        <h1>{t("contactTitle")}</h1>
        <p className="contact-intro">{t("contactIntro")}</p>

        <div className="contact-promises">
          <article className="contact-promise">
            <span className="contact-promise-icon"><i className="bx bx-conversation" /></span>
            <div>
              <h2>{t("contactResponseTitle")}</h2>
              <p>{t("contactResponseDescription")}</p>
            </div>
          </article>
          <article className="contact-promise">
            <span className="contact-promise-icon"><i className="bx bx-shield-quarter" /></span>
            <div>
              <h2>{t("contactPrivacyTitle")}</h2>
              <p>{t("contactPrivacyDescription")}</p>
            </div>
          </article>
        </div>
        <div className="contact-decoration" aria-hidden="true">GROW<br />TOGETHER</div>
      </section>

      <section className="contact-panel">
        {sent ? (
          <div className="contact-success" role="status" aria-live="polite">
            <span className="contact-success-icon"><i className="bx bx-check" /></span>
            <p className="contact-form-eyebrow">{t("contactEyebrow")}</p>
            <h2>{t("contactSentTitle")}</h2>
            <p>{t("contactSentDescription")}</p>
            <button type="button" className="contact-submit" onClick={() => setSent(false)}>
              {t("sendAnotherMessage")} <i className="bx bx-right-arrow-alt" />
            </button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={submitMessage}>
            <div className="contact-form-heading">
              <p className="contact-form-eyebrow">AGRISENSE / SUPPORT</p>
              <h2>{t("contactFormTitle")}</h2>
              <p>{t("contactFormIntro")}</p>
            </div>

            <div className="contact-honeypot" aria-hidden="true">
              <label>
                Website
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={updateField}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </label>
            </div>

            <div className="contact-fields">
              <label className="contact-field">
                <span>{t("fullName")}</span>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder={t("namePlaceholder")}
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                />
              </label>
              <label className="contact-field">
                <span>{t("emailAddress")}</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="you@example.com"
                  maxLength={254}
                  autoComplete="email"
                  required
                />
              </label>
              <label className="contact-field">
                <span>{t("phoneNumber")} <small>{t("optional")}</small></span>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  placeholder="+1 555 000 0000"
                  maxLength={32}
                  autoComplete="tel"
                />
              </label>
              <label className="contact-field">
                <span>{t("contactTopic")}</span>
                <select name="subject" value={form.subject} onChange={updateField} required>
                  <option value="" disabled>{t("selectContactTopic")}</option>
                  <option value={t("contactAccountTopic")}>{t("contactAccountTopic")}</option>
                  <option value={t("contactTechnicalTopic")}>{t("contactTechnicalTopic")}</option>
                  <option value={t("contactFeedbackTopic")}>{t("contactFeedbackTopic")}</option>
                  <option value={t("contactOtherTopic")}>{t("contactOtherTopic")}</option>
                </select>
              </label>
              <label className="contact-field contact-field-message">
                <span>{t("yourMessage")}</span>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={updateField}
                  placeholder={t("contactMessagePlaceholder")}
                  minLength={10}
                  maxLength={4000}
                  rows={5}
                  required
                />
                <small className="contact-character-count">{form.message.length}/4000 {t("characters")}</small>
              </label>
            </div>

            {error && <p className="contact-error" role="alert">{error}</p>}
            <button type="submit" className="contact-submit" disabled={loading}>
              {loading ? t("sendingMessage") : t("sendMessage")}
              <i className={`bx ${loading ? "bx-loader-alt contact-spinner" : "bx-send"}`} />
            </button>
            <p className="contact-form-footnote">
              <i className="bx bx-lock-alt" /> {t("contactPrivacyDescription")}
            </p>
          </form>
        )}
      </section>
    </main>
  );
}
