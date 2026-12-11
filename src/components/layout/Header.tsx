import { useState, useEffect, useRef, useMemo } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Package,
  User,
  ShoppingCart,
  ChevronDown,
  Menu,
  X,
  Home,
  ShoppingBag,
  LayoutGrid,
  Check,
  ArrowRight,
  Truck,
  CheckCircle2,
  LogIn,
  UserPlus,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAccount } from "@/context/AccountContext";
import { useCart } from "@/context/CartContext";
import { useVehicle } from "@/context/VehicleContext";
import type { Product } from "@/data/products";
import { validateVin, decodeSampleVin } from "@/data/vehicles";
import { getProducts, getProductFallbackImage } from "@/services/productApi";
import type { AccountTierId } from "@/lib/pricing";
import styles from "./Header.module.scss";
import logoLight from "@/assets/Bayline_logo.svg";

export default function Header() {
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const [accountMenuPath, setAccountMenuPath] = useState<string | null>(null);
  const [megaMenuPath, setMegaMenuPath] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isMobileMenuOpen = mobileMenuPath === location.pathname;
  const isAccountMenuOpen = accountMenuPath === location.pathname;
  const isMegaMenuOpen = megaMenuPath === location.pathname;

  const setIsMobileMenuOpen = (open: boolean) =>
    setMobileMenuPath(open ? location.pathname : null);
  const setIsAccountMenuOpen = (
    open: boolean | ((prev: boolean) => boolean)
  ) =>
    setAccountMenuPath((prev) => {
      const currentlyOpen = prev === location.pathname;
      const next = typeof open === "function" ? open(currentlyOpen) : open;
      return next ? location.pathname : null;
    });
  const setIsMegaMenuOpen = (open: boolean) =>
    setMegaMenuPath(open ? location.pathname : null);

  const {
    account,
    setAccount,
    accountName,
    accountLabel,
    user,
    isAuthenticated,
    logout,
  } = useAccount();
  const { count, openDrawer } = useCart();
  const { setVehicle } = useVehicle();
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const searchFormRef = useRef<HTMLFormElement>(null);
  const megaMenuTimerRef = useRef<number | null>(null);

  const { data: catalogProducts = [], isPending: isCatalogLoading } =
    useQuery<Product[]>({
      queryKey: ["shop-products"],
      queryFn: () => getProducts(50),
      staleTime: 60 * 1000,
    });

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return catalogProducts
      .filter(
        (p) =>
          p.sku.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.supersedes?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [catalogProducts, searchQuery]);

  const decodedVinMatch = useMemo(() => {
    const clean = searchQuery.trim().toUpperCase();
    if (clean.length !== 17 || !validateVin(clean).isValid) return null;
    return decodeSampleVin(clean);
  }, [searchQuery]);

  const bestSellers = useMemo(() => {
    const preferred = catalogProducts.filter(
      (p) =>
        p.featured ||
        p.badge?.toLowerCase().includes("best") ||
        p.badge?.toLowerCase().includes("popular")
    );
    const preferredSkus = new Set(preferred.map((p) => p.sku));
    const rest = catalogProducts.filter((p) => !preferredSkus.has(p.sku));
    return [...preferred, ...rest].slice(0, 5);
  }, [catalogProducts]);

  const trimmedSearch = searchQuery.trim();
  const isActiveSearch = trimmedSearch.length >= 2;
  const suggestionProducts = isActiveSearch ? searchResults : bestSellers;

  const handleMegaMenuOpen = () => {
    if (megaMenuTimerRef.current) {
      window.clearTimeout(megaMenuTimerRef.current);
      megaMenuTimerRef.current = null;
    }
    setIsMegaMenuOpen(true);
  };

  const handleMegaMenuClose = () => {
    megaMenuTimerRef.current = window.setTimeout(() => {
      setIsMegaMenuOpen(false);
    }, 180);
  };

  // Click outside and Escape key handler for account dropdown, search dropdown, and mega menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isMegaMenuOpen) setMegaMenuPath(null);
        if (isAccountMenuOpen) setAccountMenuPath(null);
        if (isMobileMenuOpen) setMobileMenuPath(null);
        if (isSearchOpen) setIsSearchOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountMenuPath(null);
      }
      if (
        searchFormRef.current &&
        !searchFormRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isAccountMenuOpen, isMobileMenuOpen, isMegaMenuOpen, isSearchOpen]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);

    if (decodedVinMatch) {
      setVehicle(decodedVinMatch);
      navigate("/shop");
      return;
    }

    navigate(`/shop?search=${encodeURIComponent(trimmed)}`);
  };

  const handleAccountSelect = (tier: AccountTierId) => {
    setAccount(tier);
    setIsAccountMenuOpen(false);
  };

  return (
    <header className={styles.headerWrapper}>
      {/* -------------------------------------------------------------
          1. Top Bar (Navy)
      ------------------------------------------------------------- */}
      <div className={styles.topBar}>
        <div className={styles.topContainer}>
          <div className={styles.tagline}>
            Order by 4 PM CT for same-day dispatch · Dallas Hub
          </div>

          <ul className={styles.topLinks}>
            <li>
              <Link to="/register">For Repair Shops</Link>
            </li>
            <li>
              <Link to="/#roi-calculator">For Fleets</Link>
            </li>
            <li>
              <Link to="/request-quote">Request a Quote</Link>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleAccountSelect("shop")}
              >
                Simulate Shop Tier
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* -------------------------------------------------------------
          2. Main Header (White, 1px Hairline Border)
      ------------------------------------------------------------- */}
      <div className={styles.mainHeader}>
        <div className={styles.headerContainer}>
          {/* Left: Mobile Toggle, Brand Logo, Shop Dropdown & Search Field */}
          <div className={styles.leftGroup}>
            <button
              type="button"
              className={styles.mobileMenuBtn}
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
            >
              <Menu size={22} strokeWidth={1.5} />
            </button>

            <Link to="/" className={styles.logo} aria-label="Bayline Supply Home">
              <img src={logoLight} alt="Bayline Supply" className={styles.logoImg} />
            </Link>

            {/* Shop Nav Item with Mega Menu Hover Trigger */}
            <div
              className={styles.shopNavWrapper}
              onMouseEnter={handleMegaMenuOpen}
              onMouseLeave={handleMegaMenuClose}
            >
              <NavLink
                to="/shop"
                className={`${styles.shopButton} ${
                  isMegaMenuOpen ? styles.shopButtonActive : ""
                }`}
                onClick={() => setIsMegaMenuOpen(false)}
                aria-expanded={isMegaMenuOpen}
                aria-haspopup="true"
              >
                <span>Shop</span>
                <ChevronDown
                  size={14}
                  strokeWidth={2}
                  className={`${styles.shopChevron} ${
                    isMegaMenuOpen ? styles.chevronRotated : ""
                  }`}
                />
              </NavLink>
            </div>

            <form
              className={styles.searchForm}
              ref={searchFormRef}
              onSubmit={handleSearchSubmit}
            >
              <Search size={15} strokeWidth={1.75} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search by part number, SKU or VIN..."
                value={searchQuery}
                onFocus={() => setIsSearchOpen(true)}
                onClick={() => setIsSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                className={styles.searchInput}
                aria-label="Search by part number, SKU or VIN"
              />
              {searchQuery && (
                <button
                  type="button"
                  className={styles.clearSearchBtn}
                  onClick={() => {
                    setSearchQuery("");
                    setIsSearchOpen(false);
                  }}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}

              {isSearchOpen && (
                <div className={styles.searchDropdown} role="listbox" aria-label="Search Suggestions">
                  {isActiveSearch && decodedVinMatch && (
                    <>
                      <div className={styles.searchDropdownHeader}>VIN MATCH DETECTED</div>
                      <button
                        type="button"
                        className={styles.searchResultItem}
                        onClick={() => {
                          setVehicle(decodedVinMatch);
                          setIsSearchOpen(false);
                          navigate("/shop");
                        }}
                      >
                        <Truck size={18} color="#ff6b1a" />
                        <div className={styles.searchResultInfo}>
                          <strong>Filter parts for {decodedVinMatch.name}</strong>
                          <span>{decodedVinMatch.engine || "Verified Commercial Chassis"}</span>
                        </div>
                        <ArrowRight size={15} color="#0b2545" />
                      </button>
                    </>
                  )}

                  {isCatalogLoading ? (
                    <div aria-busy="true" aria-label="Loading product suggestions">
                      <div className={styles.searchDropdownHeader}>
                        {isActiveSearch
                          ? "SEARCHING CATALOG..."
                          : "LOADING BEST SELLERS..."}
                      </div>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <div key={idx} className={styles.searchSkeletonRow}>
                          <div
                            className={`${styles.searchSkeletonBase} ${styles.searchSkeletonThumb}`}
                          />
                          <div className={styles.searchSkeletonInfo}>
                            <div
                              className={`${styles.searchSkeletonBase} ${styles.searchSkeletonTitle}`}
                            />
                            <div
                              className={`${styles.searchSkeletonBase} ${styles.searchSkeletonMeta}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : suggestionProducts.length > 0 ? (
                    <>
                      <div className={styles.searchDropdownHeader}>
                        {isActiveSearch
                          ? `CATALOG MATCHES (${searchResults.length})`
                          : "BEST SELLER PRODUCTS"}
                      </div>
                      {suggestionProducts.map((item) => (
                        <Link
                          key={item.sku}
                          to={`/product/${item.sku}`}
                          className={styles.searchResultItem}
                          onClick={() => setIsSearchOpen(false)}
                        >
                          <img
                            src={
                              item.image ||
                              getProductFallbackImage(item.category, item.name)
                            }
                            alt=""
                            className={styles.searchResultThumb}
                            onError={(e) => {
                              const target = e.currentTarget;
                              const fallback = getProductFallbackImage(item.category, item.name);
                              if (target.src !== fallback && !target.src.endsWith(fallback)) {
                                target.src = fallback;
                              }
                            }}
                          />
                          <div className={styles.searchResultInfo}>
                            <strong>{item.name}</strong>
                            <span>
                              {item.sku} · {item.brand}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </>
                  ) : (
                    isActiveSearch &&
                    !decodedVinMatch && (
                      <div style={{ padding: "0.85rem", fontSize: "0.8125rem", color: "#5c6b7a" }}>
                        No instant match for &ldquo;{trimmedSearch}&rdquo;. Press Enter to search full catalog.
                      </div>
                    )
                  )}

                  {isActiveSearch ? (
                    <button
                      type="submit"
                      className={styles.searchViewAllBtn}
                    >
                      <span>Search catalog for &ldquo;{trimmedSearch}&rdquo;</span>
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.searchViewAllBtn}
                      onClick={() => {
                        setIsSearchOpen(false);
                        navigate("/shop");
                      }}
                    >
                      <span>Browse full parts catalog</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              )}
            </form>
          </div>

          {/* Right: Quick Order CTA, Account Switcher Dropdown, Divider, Cart */}
          <div className={styles.rightGroup}>
            <NavLink to="/quick-order" className={styles.quickOrderBtn}>
              <Package size={16} strokeWidth={2} />
              <span>Quick Order</span>
            </NavLink>

            {/* Account Profile & Auth Dropdown */}
            <div className={styles.accountDropdownWrapper} ref={accountMenuRef}>
              <button
                type="button"
                className={styles.signInBtn}
                onClick={() => setIsAccountMenuOpen((prev) => !prev)}
                aria-haspopup="true"
                aria-expanded={isAccountMenuOpen}
                aria-label={`Current account: ${accountName} (${accountLabel}). Click to manage account.`}
              >
                <User size={18} strokeWidth={1.5} />
                <span>
                  {isAuthenticated
                    ? user?.companyName?.split(" ").slice(0, 2).join(" ") || accountLabel
                    : account === "guest"
                    ? "Sign In"
                    : accountLabel}
                </span>
                <ChevronDown size={14} strokeWidth={1.75} />
              </button>

              {isAccountMenuOpen && (
                <div
                  className={styles.accountMenu}
                  role="menu"
                  aria-label="Account and Authentication Menu"
                >
                  {isAuthenticated && user ? (
                    <>
                      <div className={styles.accountMenuHeader}>
                        <span>{user.companyName}</span>
                      </div>
                      <Link
                        to="/account"
                        role="menuitem"
                        className={styles.accountMenuItem}
                        onClick={() => setIsAccountMenuOpen(false)}
                        style={{ textDecoration: "none" }}
                      >
                        <div className={styles.itemTextGroup}>
                          <span className={styles.itemLabel}>Account Dashboard</span>
                          <span className={styles.itemSub}>
                            {user.approvalStatus === "pending"
                              ? `Pending Verification · #${user.accountNumber}`
                              : `${accountLabel} · ${user.netTerms} (#${user.accountNumber})`}
                          </span>
                        </div>
                        <ShieldCheck size={16} strokeWidth={2} className={styles.itemCheck} />
                      </Link>

                      <button
                        type="button"
                        role="menuitem"
                        className={styles.accountMenuItem}
                        onClick={() => {
                          logout();
                          setIsAccountMenuOpen(false);
                          navigate("/login");
                        }}
                      >
                        <div className={styles.itemTextGroup}>
                          <span className={styles.itemLabel} style={{ color: "#dc2626" }}>
                            Sign Out
                          </span>
                          <span className={styles.itemSub}>End current shop session</span>
                        </div>
                        <LogOut size={16} strokeWidth={2} style={{ color: "#dc2626" }} />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className={styles.accountMenuHeader}>
                        <span>B2B ACCOUNT ACCESS</span>
                      </div>

                      <Link
                        to="/login"
                        role="menuitem"
                        className={styles.accountMenuItem}
                        onClick={() => setIsAccountMenuOpen(false)}
                        style={{ textDecoration: "none" }}
                      >
                        <div className={styles.itemTextGroup}>
                          <span className={styles.itemLabel}>Sign In</span>
                          <span className={styles.itemSub}>Access contract tier &amp; Net-30</span>
                        </div>
                        <LogIn size={16} strokeWidth={2} className={styles.itemCheck} />
                      </Link>

                      <Link
                        to="/register"
                        role="menuitem"
                        className={styles.accountMenuItem}
                        onClick={() => setIsAccountMenuOpen(false)}
                        style={{ textDecoration: "none" }}
                      >
                        <div className={styles.itemTextGroup}>
                          <span className={styles.itemLabel}>Create B2B Account</span>
                          <span className={styles.itemSub}>Apply for Shop or Fleet pricing</span>
                        </div>
                        <UserPlus size={16} strokeWidth={2} className={styles.itemCheck} />
                      </Link>

                      <div className={styles.accountMenuHeader}>
                        <span>QUICK PREVIEW TIER</span>
                      </div>

                      <button
                        type="button"
                        role="menuitem"
                        className={`${styles.accountMenuItem} ${
                          account === "guest" ? styles.activeMenuItem : ""
                        }`}
                        onClick={() => handleAccountSelect("guest")}
                      >
                        <div className={styles.itemTextGroup}>
                          <span className={styles.itemLabel}>Guest</span>
                          <span className={styles.itemSub}>List Price (0% off)</span>
                        </div>
                        {account === "guest" && (
                          <Check size={16} strokeWidth={2.5} className={styles.itemCheck} />
                        )}
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className={`${styles.accountMenuItem} ${
                          account === "shop" ? styles.activeMenuItem : ""
                        }`}
                        onClick={() => handleAccountSelect("shop")}
                      >
                        <div className={styles.itemTextGroup}>
                          <span className={styles.itemLabel}>Reliable Auto Repair</span>
                          <span className={styles.itemSub}>Tier 1 Shop · 12% off list</span>
                        </div>
                        {account === "shop" && (
                          <Check size={16} strokeWidth={2.5} className={styles.itemCheck} />
                        )}
                      </button>

                      <button
                        type="button"
                        role="menuitem"
                        className={`${styles.accountMenuItem} ${
                          account === "fleet" ? styles.activeMenuItem : ""
                        }`}
                        onClick={() => handleAccountSelect("fleet")}
                      >
                        <div className={styles.itemTextGroup}>
                          <span className={styles.itemLabel}>Metro Fleet Services</span>
                          <span className={styles.itemSub}>Tier 2 Fleet · 20% off list</span>
                        </div>
                        {account === "fleet" && (
                          <Check size={16} strokeWidth={2.5} className={styles.itemCheck} />
                        )}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className={styles.divider} aria-hidden="true" />

            {/* Cart Button: opens MiniCartDrawer and shows live count */}
            <button
              type="button"
              className={styles.cartBtn}
              onClick={openDrawer}
              aria-label={`Shopping Cart with ${count} items`}
            >
              <ShoppingCart size={22} strokeWidth={1.5} />
              {count > 0 && (
                <span className={styles.cartBadge} aria-hidden="true">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Full-Width Mega Menu Dropdown */}
        {isMegaMenuOpen && (
          <div
            className={styles.megaMenuPanel}
            onMouseEnter={handleMegaMenuOpen}
            onMouseLeave={handleMegaMenuClose}
            role="region"
            aria-label="Shop Catalog Mega Menu"
          >
            <div className={styles.megaMenuContainer}>
              {/* Column 1: Commercial Categories */}
              <div className={styles.megaMenuColumn}>
                <span className={styles.columnTitle}>PARTS BY CATEGORY</span>
                <ul className={styles.megaLinksList}>
                  <li>
                    <Link
                      to="/shop?category=brakes"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>Brakes & Friction</span>
                      <span className={styles.linkSub}>
                        Ceramic pads, heavy rotors, calipers
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?category=filters"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>
                        Commercial Filtration
                      </span>
                      <span className={styles.linkSub}>
                        Synthetic oil, cabin & fuel filters
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?category=fluids-chemicals"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>
                        Fluids & Lubricants
                      </span>
                      <span className={styles.linkSub}>
                        5W-30 synthetic drums, DOT4 fluids
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?category=batteries-electrical"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>
                        Batteries & Electrical
                      </span>
                      <span className={styles.linkSub}>
                        Commercial AGM batteries, alternators
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?category=belts-hoses-cooling"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>Belts & Cooling</span>
                      <span className={styles.linkSub}>
                        Fleet serpentine belts, water pumps
                      </span>
                    </Link>
                  </li>
                </ul>
                <Link
                  to="/shop"
                  className={styles.viewAllLink}
                  onClick={() => setIsMegaMenuOpen(false)}
                >
                  <span>View All Categories</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              {/* Column 2: Shop by Vehicle */}
              <div className={styles.megaMenuColumn}>
                <span className={styles.columnTitle}>SHOP BY FLEET VEHICLE</span>
                <ul className={styles.megaLinksList}>
                  <li>
                    <Link
                      to="/shop?search=transit"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>
                        Ford Transit 150/250/350
                      </span>
                      <span className={styles.linkSub}>
                        2015-2024 · 3.5L V6 & EcoBoost
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?search=f150"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>
                        Ford F-150 Commercial
                      </span>
                      <span className={styles.linkSub}>
                        2015-2023 · Fleet Service Edition
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?search=silverado"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>
                        Chevrolet Express / Silverado
                      </span>
                      <span className={styles.linkSub}>
                        2014-2023 · 1500 & 2500 Cargo
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?search=ram"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>
                        Ram 1500 / 2500 Tradesman
                      </span>
                      <span className={styles.linkSub}>
                        2014-2022 · Heavy Fleet Duty
                      </span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?instock=true"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span className={styles.linkTitle}>
                        Universal Commercial Spec
                      </span>
                      <span className={styles.linkSub}>
                        Tested North American fleet standards
                      </span>
                    </Link>
                  </li>
                </ul>
                <Link
                  to="/shop"
                  className={styles.viewAllLink}
                  onClick={() => setIsMegaMenuOpen(false)}
                >
                  <span>Open Vehicle Fitment Guide</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              {/* Column 3: Commercial Brands */}
              <div className={styles.megaMenuColumn}>
                <span className={styles.columnTitle}>COMMERCIAL BRANDS</span>
                <ul className={styles.megaBrandList}>
                  <li>
                    <Link
                      to="/shop?brand=Kestrel"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <strong>Kestrel</strong> · Severe Duty Friction
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?brand=Halden"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <strong>Halden</strong> · Commercial Filtration
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?brand=Vantro"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <strong>Vantro</strong> · Electrical & Power
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shop?brand=Brightmoor"
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <strong>Brightmoor</strong> · Synthetic Lubricants
                    </Link>
                  </li>
                </ul>

                <Link
                  to="/shop"
                  className={styles.viewAllLink}
                  onClick={() => setIsMegaMenuOpen(false)}
                >
                  <span>View All Brands</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              {/* Column 4: B2B Commercial Spotlight */}
              <div className={`${styles.megaMenuColumn} ${styles.hubCardColumn}`}>
                <div className={styles.b2bHubCard}>
                  <div className={styles.hubCardHeader}>
                    <span className={styles.hubEyebrow}>B2B COMMERCIAL HUB</span>
                    <h4 className={styles.hubHeading}>Fast Bay Fulfillment</h4>
                  </div>

                  <div className={styles.hubFeaturesList}>
                    <div className={styles.hubFeature}>
                      <Package size={15} />
                      <span>
                        <strong>Multi-SKU Rapid Order:</strong> Input part numbers in 30 seconds
                      </span>
                    </div>
                    <div className={styles.hubFeature}>
                      <Truck size={15} />
                      <span>
                        <strong>Dallas Hub Stock:</strong> Same-day dispatch if ordered by 4 PM CST
                      </span>
                    </div>
                    <div className={styles.hubFeature}>
                      <CheckCircle2 size={15} />
                      <span>
                        <strong>Contract Rates:</strong> Up to 20% off for verified shops
                      </span>
                    </div>
                  </div>

                  <div className={styles.hubCtaGroup}>
                    <Link
                      to="/quick-order"
                      className={styles.hubPrimaryBtn}
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span>Quick Order Pad</span>
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      to="/shop"
                      className={styles.hubSecondaryLink}
                      onClick={() => setIsMegaMenuOpen(false)}
                    >
                      <span>Explore All 500+ Commercial Parts</span>
                      <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* -------------------------------------------------------------
          3. Mobile Drawer & Overlay
      ------------------------------------------------------------- */}
      <div
        className={`${styles.mobileOverlay} ${isMobileMenuOpen ? styles.open : ""}`}
        onClick={() => setIsMobileMenuOpen(false)}
        aria-hidden="true"
      />

      <div
        className={`${styles.mobileDrawer} ${isMobileMenuOpen ? styles.open : ""}`}
        aria-label="Mobile Navigation"
        role="dialog"
        aria-modal="true"
      >
        <div className={styles.drawerHeader}>
          <Link to="/" className={styles.logo} onClick={() => setIsMobileMenuOpen(false)}>
            <img src={logoLight} alt="Bayline Supply" className={styles.logoImg} />
          </Link>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        <div className={styles.drawerBody}>
          <form className={styles.mobileSearchForm} onSubmit={handleSearchSubmit}>
            <Search size={15} strokeWidth={1.75} />
            <input
              type="text"
              placeholder="Search SKU, part, or VIN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Mobile catalog search"
            />
          </form>

          <NavLink
            to="/quick-order"
            className={styles.mobileQuickOrder}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <Package size={18} strokeWidth={2} />
            <span>Quick Order</span>
          </NavLink>

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? `${styles.mobileNavLink} ${styles.active}` : styles.mobileNavLink
            }
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <Home size={18} strokeWidth={1.5} />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/shop"
            className={({ isActive }) =>
              isActive ? `${styles.mobileNavLink} ${styles.active}` : styles.mobileNavLink
            }
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <ShoppingBag size={18} strokeWidth={1.5} />
            <span>Shop All Parts</span>
          </NavLink>

          <NavLink
            to="/#categories"
            className={styles.mobileNavLink}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <LayoutGrid size={18} strokeWidth={1.5} />
            <span>Categories</span>
          </NavLink>

          {/* Mobile Account & Auth */}
          <div style={{ padding: "8px 12px", borderTop: "1px solid #d5dbe1", marginTop: "8px" }}>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#5c6b7a", textTransform: "uppercase" }}>
              {isAuthenticated ? `${accountName} (${accountLabel})` : `Preview: ${accountName}`}
            </span>
            {isAuthenticated ? (
              <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                <Link
                  to="/account"
                  onClick={() => setIsMobileMenuOpen(false)}
                  style={{
                    fontSize: "0.8125rem",
                    fontWeight: 700,
                    padding: "6px 10px",
                    borderRadius: "6px",
                    backgroundColor: "#0b2545",
                    color: "#ffffff",
                    textDecoration: "none",
                  }}
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                    navigate("/login");
                  }}
                  style={{
                    fontSize: "0.8125rem",
                    fontWeight: 700,
                    padding: "6px 10px",
                    borderRadius: "6px",
                    border: "1px solid #fecaca",
                    backgroundColor: "#fef2f2",
                    color: "#dc2626",
                    cursor: "pointer",
                  }}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                  <Link
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      fontSize: "0.8125rem",
                      fontWeight: 700,
                      padding: "6px 10px",
                      borderRadius: "6px",
                      backgroundColor: "#f97316",
                      color: "#ffffff",
                      textDecoration: "none",
                    }}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{
                      fontSize: "0.8125rem",
                      fontWeight: 700,
                      padding: "6px 10px",
                      borderRadius: "6px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#ffffff",
                      color: "#0b2545",
                      textDecoration: "none",
                    }}
                  >
                    Register
                  </Link>
                </div>
                <div style={{ display: "flex", gap: "6px", marginTop: "8px" }}>
                  {(["guest", "shop", "fleet"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      style={{
                        fontSize: "0.75rem",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        border: "1px solid #d5dbe1",
                        backgroundColor: account === t ? "#0b2545" : "#ffffff",
                        color: account === t ? "#ffffff" : "#0b2545",
                        cursor: "pointer",
                      }}
                      onClick={() => handleAccountSelect(t)}
                    >
                      {t === "guest" ? "Guest" : t === "shop" ? "Shop" : "Fleet"}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            className={styles.mobileNavLink}
            onClick={() => {
              setIsMobileMenuOpen(false);
              openDrawer();
            }}
            style={{ width: "100%", textAlign: "left" }}
          >
            <ShoppingCart size={18} strokeWidth={1.5} />
            <span>Cart ({count})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
