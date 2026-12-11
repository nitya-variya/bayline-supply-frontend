import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ShieldCheck,
  Percent,
  Building2,
  LogOut,
  ArrowRight,
  Truck,
  Save,
  LogIn,
  UserPlus,
  Clock,
  AlertTriangle,
  RefreshCw,
  Package,
} from "lucide-react";
import { useAccount } from "@/context/AccountContext";
import { useVehicle } from "@/context/VehicleContext";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { fetchMyOrders } from "@/services/orderApi";
import type { OrderReceipt } from "@/services/orderApi";
import { formatMoney } from "@/lib/money";
import styles from "./Account.module.scss";

export default function Account() {
  const navigate = useNavigate();
  const {
    user,
    tierMeta,
    isAuthenticated,
    isAuthLoading,
    logout,
    updateProfile,
    refreshSession,
  } = useAccount();
  const { vehicle } = useVehicle();
  const { count } = useCart();
  const { showToast } = useToast();

  const { data: orders = [], isLoading: isOrdersLoading } = useQuery<OrderReceipt[]>({
    queryKey: ["my-orders", user?.id],
    queryFn: () => fetchMyOrders(),
    enabled: isAuthenticated,
    staleTime: 30 * 1000,
  });

  const [draft, setDraft] = useState<{
    userId: number;
    name: string;
    companyName: string;
    phone: string;
    taxId: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshingStatus, setIsRefreshingStatus] = useState(false);

  const currentUserId = user?.id ?? 0;
  const activeDraft = draft && draft.userId === currentUserId ? draft : null;
  const name = activeDraft ? activeDraft.name : user?.name || "";
  const companyName = activeDraft ? activeDraft.companyName : user?.companyName || "";
  const phone = activeDraft ? activeDraft.phone : user?.phone || "";
  const taxId = activeDraft ? activeDraft.taxId : user?.taxId || "";

  const updateDraftField = (
    field: "name" | "companyName" | "phone" | "taxId",
    value: string
  ) => {
    setDraft({
      userId: currentUserId,
      name,
      companyName,
      phone,
      taxId,
      [field]: value,
    });
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !companyName.trim()) {
      showToast("Contact name and company name are required.");
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        companyName: companyName.trim(),
        phone: phone.trim(),
        taxId: taxId.trim(),
      });
      showToast("Commercial account profile saved.");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    showToast("Signed out of commercial account.");
    navigate("/login");
  };

  const handleRefreshStatus = async () => {
    setIsRefreshingStatus(true);
    try {
      const updated = await refreshSession();
      if (updated?.approvalStatus === "approved") {
        showToast(`Approved! ${updated.discountPercent}% contract pricing is now active.`);
      } else {
        showToast("Account is still pending commercial verification.");
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not refresh status.");
    } finally {
      setIsRefreshingStatus(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div className={styles.accountPage}>
        <div className={styles.container}>
          <div className={styles.guestCard}>
            <h1>Verifying Account Session...</h1>
            <p>Connecting to your Bayline commercial account.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className={styles.accountPage}>
        <div className={styles.container}>
          <div className={styles.guestCard}>
            <ShieldCheck size={40} color="#f97316" />
            <h1>Commercial Account Portal</h1>
            <p>
              Sign in with your Bayline shop or fleet credentials to view your contract discount
              tier, order history, and saved business profile.
            </p>
            <div className={styles.guestActions}>
              <Link to="/login" className={styles.primaryBtn}>
                <LogIn size={17} />
                <span>Sign In</span>
              </Link>
              <Link to="/register" className={styles.secondaryBtn}>
                <UserPlus size={17} />
                <span>Apply for B2B Account</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.accountPage}>
      <div className={styles.container}>
        {/* Header Identity Banner */}
        <section className={styles.headerBanner}>
          <div className={styles.identityGroup}>
            <div className={styles.badgeRow}>
              <span className={styles.tierBadge}>
                <ShieldCheck size={13} />
                <span>{tierMeta.badge}</span>
              </span>
              <span className={styles.acctCode}>Acct #{user.accountNumber}</span>
            </div>
            <h1 className={styles.companyHeading}>{user.companyName}</h1>
            <p className={styles.contactSub}>
              {user.name} · {user.email}
            </p>
          </div>

          <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </section>

        {/* B2B Verification Status Alert */}
        {user.approvalStatus === "pending" && (
          <section className={`${styles.statusNotice} ${styles.pendingNotice}`} role="status">
            <div className={styles.statusNoticeContent}>
              <Clock size={20} />
              <div>
                <strong>
                  Pending Commercial Verification (Requested:{" "}
                  {user.requestedTier === "fleet" ? "Tier 2 Fleet · 20% Off" : "Tier 1 Shop · 12% Off"})
                </strong>
                <p>
                  Your Reseller/Tax ID ({user.taxId || "submitted"}) is currently being reviewed{" "}
                  by our commercial team. You can browse and order at List Price (0%) now;
                  contract pricing activates immediately upon approval.
                </p>
              </div>
            </div>
            <button
              type="button"
              className={styles.refreshStatusBtn}
              onClick={handleRefreshStatus}
              disabled={isRefreshingStatus}
            >
              <RefreshCw size={14} />
              <span>{isRefreshingStatus ? "Checking..." : "Check Approval Status"}</span>
            </button>
          </section>
        )}

        {user.approvalStatus === "rejected" && (
          <section className={`${styles.statusNotice} ${styles.rejectedNotice}`} role="alert">
            <div className={styles.statusNoticeContent}>
              <AlertTriangle size={20} />
              <div>
                <strong>Commercial Verification Declined</strong>
                <p>
                  Please verify your Reseller / Fleet Tax ID below and save your profile, or
                  contact the Dallas commercial desk for assistance.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Commercial Metrics */}
        <section className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>
              <Percent size={14} /> Contract Tier Discount
            </span>
            <span className={styles.statValue}>{user.discountPercent}% Off List</span>
            <span className={styles.statHint}>
              Stacks with 5%–12% bulk quantity breaks
            </span>
          </div>

          <div className={styles.statCard}>
            <span className={styles.statLabel}>
              <Building2 size={14} /> Primary Dispatch Hub
            </span>
            <span className={styles.statValue}>Dallas Hub</span>
            <span className={styles.statHint}>4:00 PM CST same-day cutoff</span>
          </div>
        </section>

        {/* Main Grid: Editable Profile + Quick Actions */}
        <section className={styles.mainGrid}>
          <div className={styles.panelCard}>
            <h2>Business Profile Settings</h2>
            <p className={styles.panelDesc}>
              Update your primary contact details, company name, and commercial tax ID.
            </p>

            <form className={styles.profileForm} onSubmit={handleSaveProfile}>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label htmlFor="acct-name">Primary Contact Name</label>
                  <input
                    id="acct-name"
                    type="text"
                    value={name}
                    onChange={(e) => updateDraftField("name", e.target.value)}
                    disabled={isSaving}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="acct-company">Company / Shop Name</label>
                  <input
                    id="acct-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => updateDraftField("companyName", e.target.value)}
                    disabled={isSaving}
                  />
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label htmlFor="acct-phone">Dispatch Phone</label>
                  <input
                    id="acct-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => updateDraftField("phone", e.target.value)}
                    placeholder="(214) 555-0100"
                    disabled={isSaving}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="acct-tax">Reseller / Fleet Tax ID</label>
                  <input
                    id="acct-tax"
                    type="text"
                    value={taxId}
                    onChange={(e) => updateDraftField("taxId", e.target.value)}
                    placeholder="TX-00-00000"
                    disabled={isSaving}
                  />
                </div>
              </div>

              <div>
                <button type="submit" className={styles.primaryBtn} disabled={isSaving}>
                  <Save size={16} />
                  <span>{isSaving ? "Saving..." : "Save Profile Changes"}</span>
                </button>
              </div>
            </form>
          </div>

          <div className={styles.panelCard}>
            <h2>Fleet &amp; Purchasing Shortcuts</h2>
            <p className={styles.panelDesc}>
              Jump straight to live contract pricing and fitment tools.
            </p>

            <div className={styles.quickLinksStack}>
              <Link to="/shop" className={styles.quickLinkTile}>
                <div>
                  <strong>Browse Commercial Catalog</strong>
                  <span>View all parts at {user.discountPercent}% contract discount</span>
                </div>
                <ArrowRight size={16} />
              </Link>

              <Link to="/quick-order" className={styles.quickLinkTile}>
                <div>
                  <strong>Bulk SKU Quick Order</strong>
                  <span>Enter multiple part numbers &amp; quantities fast</span>
                </div>
                <ArrowRight size={16} />
              </Link>

              <Link to="/cart" className={styles.quickLinkTile}>
                <div>
                  <strong>Active Order Cart ({count} units)</strong>
                  <span>Review line items and core deposits</span>
                </div>
                <ArrowRight size={16} />
              </Link>

              <div className={styles.quickLinkTile} style={{ cursor: "default" }}>
                <div>
                  <strong>
                    <Truck size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
                    {vehicle ? vehicle.name : "No Fleet Vehicle Selected"}
                  </strong>
                  <span>
                    {vehicle
                      ? `${vehicle.engine || "Commercial Fitment Active"}`
                      : "Select a vehicle on Shop or Product pages"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recent WooCommerce Orders */}
        <section className={styles.ordersSection}>
          <div className={styles.panelCard}>
            <div className={styles.ordersHeaderRow}>
              <div>
                <h2>
                  <Package size={18} style={{ verticalAlign: "middle", marginRight: 8 }} />
                  Recent Commercial Orders
                </h2>
                <p className={styles.panelDesc} style={{ marginBottom: 0 }}>
                  View recent commercial orders, PO references, and fulfillment status.
                </p>
              </div>
              <Link to="/shop" className={styles.secondaryBtn}>
                Place New Order
              </Link>
            </div>

            {isOrdersLoading ? (
              <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: "1rem" }}>
                Loading commercial orders...
              </p>
            ) : orders.length === 0 ? (
              <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: "1rem" }}>
                No orders placed under this account yet. Add parts from the catalog to test live checkout!
              </p>
            ) : (
              <div className={styles.ordersTableWrap}>
                <table className={styles.ordersTable}>
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Date</th>
                      <th>PO #</th>
                      <th>Dispatch Method</th>
                      <th>Status</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((ord) => (
                      <tr key={ord.orderId}>
                        <td>
                          <strong>#{ord.orderNumber}</strong>
                        </td>
                        <td>{new Date(ord.createdAt).toLocaleDateString()}</td>
                        <td>{ord.poNumber || "—"}</td>
                        <td>{ord.deliveryLabel}</td>
                        <td>
                          <span className={styles.orderStatusBadge}>{ord.status}</span>
                        </td>
                        <td>
                          <strong>{formatMoney(ord.totalCents)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
