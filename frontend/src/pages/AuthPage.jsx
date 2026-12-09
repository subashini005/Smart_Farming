import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "boxicons/css/boxicons.min.css";
import "../Authpage-styles.css";
import { nodeApiBase } from "../config";
import { useLanguage } from "../LanguageContext";

const API = nodeApiBase;

export default function AuthPage() {
  const navigate = useNavigate();
  const { t, translateBackend } = useLanguage();
  const [activeForm, setActiveForm] = useState("login");
  const [containerActive, setContainerActive] = useState(false);
  const [otpPurpose, setOtpPurpose] = useState("");
  const [userId, setUserId] = useState("");
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({ username: "", email: "", password: "" });
  const [forgotEmail, setForgotEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const showForm = (form) => setActiveForm(form);
  const showError = (err, fallbackKey) => {
    const message = err.response?.data?.message;
    alert(message ? translateBackend(message) : t(fallbackKey));
  };

  const handleSignup = async () => {
    if (!signupData.username || !signupData.email || !signupData.password) {
      alert(t("fillSignupFields"));
      return;
    }
    try {
      const res = await axios.post(`${API}/signup`, signupData);
      alert(t("otpSent"));
      setUserId(res.data.userId);
      setOtpPurpose("signup");
      setContainerActive(false);
      showForm("otp");
    } catch (err) {
      showError(err, "signupFailed");
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      alert(t("enterOtpMessage"));
      return;
    }
    try {
      if (otpPurpose === "signup") {
        await axios.post(`${API}/verify-otp`, { userId, otp });
        alert(t("emailVerified"));
        showForm("login");
      } else {
        if (!newPassword) {
          alert(t("enterNewPassword"));
          return;
        }
        await axios.post(`${API}/reset-password`, { userId, otp, newPassword });
        alert(t("passwordReset"));
        showForm("login");
      }
    } catch (err) {
      showError(err, "otpVerificationFailed");
    }
  };

  const handleLogin = async () => {
    if (!loginData.email || !loginData.password) {
      alert(t("enterLoginDetails"));
      return;
    }
    try {
      const res = await axios.post(`${API}/login`, loginData);
      const { username, message } = res.data;
      alert(message === "Login successful" ? t("loginSuccess") : translateBackend(message));
      if (message === "Login successful") {
        localStorage.setItem("smart-farming-user", username || "Farmer");
        navigate("/choose-language", { state: { username } });
      }
    } catch (err) {
      showError(err, "loginFailed");
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotEmail) {
      alert(t("enterEmail"));
      return;
    }
    try {
      const res = await axios.post(`${API}/forgot-password`, { email: forgotEmail });
      alert(t("resetOtpSent"));
      setUserId(res.data.userId);
      setOtpPurpose("forgot");
      showForm("otp");
    } catch (err) {
      showError(err, "forgotPasswordFailed");
    }
  };

  return (
    <div className={`auth-container ${containerActive ? "active" : ""}`}>
      {activeForm === "login" && (
        <div className="form-box login">
          <form onSubmit={(event) => { event.preventDefault(); handleLogin(); }}>
            <h1>{t("login")}</h1>
            <div className="input-box">
              <input type="email" placeholder={t("email")} value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}/>
            </div>
            <div className="input-box">
              <input type="password" placeholder={t("password")} value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}/>
              <i className="bx bxs-lock-alt"></i>
            </div>
            <div className="forgot-link">
              <a href="#" onClick={(e) => { e.preventDefault(); showForm("forgot-email"); }}>{t("forgotPassword")}</a>
            </div>
            <button type="submit" className="btn">{t("login")}</button>
          </form>
        </div>
      )}

      {activeForm === "register" && (
        <div className="form-box register">
          <form onSubmit={(event) => { event.preventDefault(); handleSignup(); }}>
            <h1>{t("register")}</h1>
            <div className="input-box">
              <input placeholder={t("username")} value={signupData.username} onChange={(e) => setSignupData({ ...signupData, username: e.target.value })} />
            </div>
            <div className="input-box">
              <input placeholder={t("email")} value={signupData.email} onChange={(e) => setSignupData({ ...signupData, email: e.target.value })} />
            </div>
            <div className="input-box">
              <input type="password" placeholder={t("password")} value={signupData.password} onChange={(e) => setSignupData({ ...signupData, password: e.target.value })} />
            </div>
            <button type="submit" className="btn">{t("signUp")}</button>
          </form>
        </div>
      )}

      {activeForm === "otp" && (
        <div className="form-box otp">
          <form onSubmit={(event) => { event.preventDefault(); handleVerifyOtp(); }}>
            <h1>{t("verifyOtp")}</h1>
            <div className="input-box">
              <input placeholder={t("enterOtp")} value={otp} onChange={(e) => setOtp(e.target.value)} />
            </div>
            {otpPurpose === "forgot" && (
              <div className="input-box">
                <input type="password" placeholder={t("newPassword")} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
            )}
            <button type="submit" className="btn">{t("verify")}</button>
          </form>
        </div>
      )}

      {activeForm === "forgot-email" && (
        <div className="form-box forgot-email">
          <form onSubmit={(event) => { event.preventDefault(); handleForgotPassword(); }}>
            <h1>{t("forgotPasswordTitle")}</h1>
            <div className="input-box">
              <input placeholder={t("enterEmail")} value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
            </div>
            <button type="submit" className="btn">{t("sendOtp")}</button>
          </form>
        </div>
      )}

      <div className="toggle-box">
        <div className="toggle-panel toggle-left">
          <h1>{t("helloWelcome")}</h1>
          <p>{t("dontHaveAccount")}</p>
          <button className="btn" onClick={() => { setContainerActive(true); showForm("register"); }}>{t("register")}</button>
        </div>
        <div className="toggle-panel toggle-right">
          <h1>{t("welcomeBack")}</h1>
          <p>{t("alreadyHaveAccount")}</p>
          <button className="btn" onClick={() => { setContainerActive(false); showForm("login"); }}>{t("login")}</button>
        </div>
      </div>
    </div>
  );
}