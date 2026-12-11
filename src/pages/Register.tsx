import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
  UserPlus,
} from "lucide-react";
import { useAccount } from "@/context/AccountContext";
import { useToast } from "@/context/ToastContext";
import { CheckoutChoiceBanner } from "@/components/checkout/CheckoutChoiceBanner";
import { MIN_PASSWORD_LENGTH, validateNewPassword } from "@/lib/passwordPolicy";
import styles from "./Auth.module.scss";

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAccount();
  const { showToast } = useToast();

  const authState = (location.state as { from?: string; checkoutIntent?: boolean } | null) || {};
  const redirectTo = authState.from || "/account";
  const isCheckoutRedirect = Boolean(authState.checkoutIntent);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [taxId, setTaxId] = useState("");
  const [accountType, setAccountType] = useState<"shop" | "fleet">("shop");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim() || !email.trim() || !companyName.trim() || !taxId.trim() || !password) {
      setError(
        "Please fill in your name, business email, company name, Reseller/Tax ID, and password."
      );
      return;
    }
    const passwordError = validateNewPassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const createdUser = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        companyName: companyName.trim(),
        phone: phone.trim(),
        taxId: taxId.trim(),
        accountType,
      });

      showToast(
        `Application submitted for ${createdUser.companyName} (${createdUser.accountNumber}). Pending Tax ID verification.`
      );
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Account creation failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authContainer}>
        {/* Left: Onboarding Info */}
        <aside className={styles.brandPanel}>
          <div>
            <div className={styles.eyebrow}>
              <ShieldCheck size={15} />
              <span>WHOLESALE ONBOARDING</span>
            </div>
            <h2 className={styles.panelTitle}>
              Verified B2B Wholesale Trade Account
            </h2>
            <p className={styles.panelSubtitle}>
              Your application is reviewed directly by our commercial desk. New accounts start at
              List Price (0%) until your Reseller / Tax ID is verified.
            </p>

            <ul className={styles.perksList}>
              <li>
                <CheckCircle2 size={17} />
                <span>
                  <strong>Tier 1 Repair Shop (Upon Approval):</strong> 12% contract discount +
                  bulk volume quantity breaks.
                </span>
              </li>
              <li>
                <CheckCircle2 size={17} />
                <span>
                  <strong>Tier 2 Commercial Fleet (Upon Approval):</strong> 20% contract discount +
                  priority Dallas Hub dispatch.
                </span>
              </li>
              <li>
                <CheckCircle2 size={17} />
                <span>
                  <strong>Fast Account Verification:</strong> Commercial applications are reviewed
                  promptly by our Dallas support desk.
                </span>
              </li>
            </ul>
          </div>

          <div className={styles.panelFooterNote}>
            All commercial account applications and tax documentation are verified securely before
            contract pricing tiers activate.
          </div>
        </aside>

        {/* Right: Registration Form */}
        <div className={styles.formPanel}>
          <div className={styles.formHeader}>
            <h1>Apply for Commercial B2B Access</h1>
            <p>Create your repair shop or fleet purchasing profile.</p>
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
            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label htmlFor="reg-name">Contact Full Name *</label>
                <div className={styles.inputWrap}>
                  <input
                    id="reg-name"
                    type="text"
                    placeholder="Jordan Alvarez"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="reg-company">Shop / Fleet Company Name *</label>
                <div className={styles.inputWrap}>
                  <input
                    id="reg-company"
                    type="text"
                    placeholder="Apex Diesel &amp; Brake LLC"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="reg-email">Business Email *</label>
              <div className={styles.inputWrap}>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  placeholder="parts@apexdiesel.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label htmlFor="reg-phone">Dispatch Phone</label>
                <div className={styles.inputWrap}>
                  <input
                    id="reg-phone"
                    type="tel"
                    placeholder="(214) 555-0182"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="reg-tax">Reseller / Business Tax ID *</label>
                <div className={styles.inputWrap}>
                  <input
                    id="reg-tax"
                    type="text"
                    placeholder="TX-84-29104"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            <div className={styles.field}>
              <label>Requested Pricing Tier (Unlocked Upon Verification)</label>
              <div className={styles.tierSelectorGrid}>
                <button
                  type="button"
                  className={`${styles.tierOptionCard} ${
                    accountType === "shop" ? styles.activeTierCard : ""
                  }`}
                  onClick={() => setAccountType("shop")}
                >
                  <strong>Tier 1 · Repair Shop</strong>
                  <span>12% off list · Bulk pricing</span>
                </button>
                <button
                  type="button"
                  className={`${styles.tierOptionCard} ${
                    accountType === "fleet" ? styles.activeTierCard : ""
                  }`}
                  onClick={() => setAccountType("fleet")}
                >
                  <strong>Tier 2 · Commercial Fleet</strong>
                  <span>20% off list · Priority dispatch</span>
                </button>
              </div>
            </div>

            <div className={styles.fieldRow}>
              <div className={styles.field}>
                <label htmlFor="reg-password">Password *</label>
                <div className={`${styles.inputWrap} ${styles.withRightIcon}`}>
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    aria-describedby="reg-password-help"
                    minLength={MIN_PASSWORD_LENGTH}
                    placeholder={`Min. ${MIN_PASSWORD_LENGTH} characters`}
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
                <small id="reg-password-help">
                  Use at least {MIN_PASSWORD_LENGTH} characters. A password manager or long passphrase is recommended.
                </small>
              </div>

              <div className={styles.field}>
                <label htmlFor="reg-confirm">Confirm Password *</label>
                <div className={styles.inputWrap}>
                  <input
                    id="reg-confirm"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              <UserPlus size={18} />
              <span>{isSubmitting ? "Creating Account..." : "Create Commercial Account"}</span>
            </button>
          </form>

          <div className={styles.switchLinkRow}>
            Already have a Bayline account?{" "}
            <Link
              to="/login"
              state={{ from: redirectTo, checkoutIntent: isCheckoutRedirect }}
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
