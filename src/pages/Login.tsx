import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  ShieldCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
  LogIn,
} from "lucide-react";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import { CheckoutChoiceBanner } from "@/components/checkout/CheckoutChoiceBanner";
import styles from "./Auth.module.scss";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginAsDemo } = useAccount();
  const { showToast } = useToast();

  const authState = (location.state as { from?: string; checkoutIntent?: boolean } | null) || {};
  const redirectTo = authState.from || "/account";
  const isCheckoutRedirect = Boolean(authState.checkoutIntent);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!identifier.trim() || !password) {
      setError("Please enter both your email/username and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const loggedUser = await login(identifier.trim(), password);
      showToast(
        `Signed in as ${loggedUser.companyName} (${loggedUser.discountPercent}% contract discount active)`
      );
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (tier: "shop" | "fleet") => {
    setError("");
    setIsSubmitting(true);
    try {
      const loggedUser = await loginAsDemo(tier);
      showToast(
        `Signed in as ${loggedUser.companyName} (${loggedUser.discountPercent}% off)`
      );
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authContainer}>
        {/* Left: Commercial Value Prop Panel */}
        <aside className={styles.brandPanel}>
          <div>
            <div className={styles.eyebrow}>
              <ShieldCheck size={15} />
              <span>BAYLINE COMMERCIAL PORTAL</span>
            </div>
            <h2 className={styles.panelTitle}>
              Contract Wholesale Pricing &amp; Rapid Dispatch
            </h2>
            <p className={styles.panelSubtitle}>
              Sign in with your verified Bayline shop or fleet account to unlock contract
              discounts and rapid bulk ordering from the Dallas Hub.
            </p>

            <ul className={styles.perksList}>
              <li>
                <CheckCircle2 size={17} />
                <span>
                  <strong>Tiered Discounts:</strong> Automatic 12% Shop or 20% Fleet pricing across
                  every SKU.
                </span>
              </li>
              <li>
                <CheckCircle2 size={17} />
                <span>
                  <strong>Bulk Quantity Breaks:</strong> Stack an extra 5%–12% off on multi-unit
                  service bay orders.
                </span>
              </li>
              <li>
                <CheckCircle2 size={17} />
                <span>
                  <strong>Same-Day Cutoff:</strong> Dallas warehouse dispatch for orders placed
                  before 4:00 PM CST.
                </span>
              </li>
            </ul>
          </div>

          <div className={styles.panelFooterNote}>
            Your commercial account credentials, contract pricing tier, and order history are
            protected with encrypted session authentication.
          </div>
        </aside>

        {/* Right: Sign In Form */}
        <div className={styles.formPanel}>
          <div className={styles.formHeader}>
            <h1>Sign In to Commercial Account</h1>
            <p>Access contract pricing, account terms, and saved shop credentials.</p>
          </div>

          <CheckoutChoiceBanner
            visible={isCheckoutRedirect}
            onError={setError}
          />

          {error && (
            <div className={styles.errorAlert} role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.field}>
              <label htmlFor="login-identifier">Business Email or Username</label>
              <div className={styles.inputWrap}>
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="manager@yourshop.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="login-password">Password</label>
              <div className={`${styles.inputWrap} ${styles.withRightIcon}`}>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  className={styles.togglePwdBtn}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              <LogIn size={18} />
              <span>{isSubmitting ? "Authenticating..." : "Sign In"}</span>
            </button>
          </form>

          <div className={styles.demoDivider}>OR 1-CLICK SAMPLE COMMERCIAL ACCOUNTS</div>

          <div className={styles.demoButtons}>
            <button
              type="button"
              className={styles.demoBtn}
              disabled={isSubmitting}
              onClick={() => handleDemoLogin("shop")}
            >
              <strong>Reliable Auto Repair</strong>
              <span>Tier 1 Shop · 12% off contract rate</span>
            </button>
            <button
              type="button"
              className={styles.demoBtn}
              disabled={isSubmitting}
              onClick={() => handleDemoLogin("fleet")}
            >
              <strong>Metro Fleet Services</strong>
              <span>Tier 2 Fleet · 20% off contract rate</span>
            </button>
          </div>

          <div className={styles.switchLinkRow}>
            Need a wholesale shop account?{" "}
            <Link
              to="/register"
              state={{ from: redirectTo, checkoutIntent: isCheckoutRedirect }}
            >
              Apply for B2B Access
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
