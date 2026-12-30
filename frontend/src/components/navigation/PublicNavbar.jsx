import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import useAuthStore from "../../store/authStore";

const links = [
  { label: "Platform", href: "#platform" },
  { label: "For your store", href: "#storefront" },
  { label: "How it works", href: "#how-it-works" },
];

const PublicNavbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const isLoading = useAuthStore((state) => state.isLoading);

  const dashboardPath =
    user?.platformRole === "platformAdmin" ? "/admin" : "/dashboard";

  const handleLogout = async () => {
    setMenuOpen(false);

    try {
      await logout();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to log out. Please try again."
      );
    } finally {
      navigate("/", { replace: true });
    }
  };

  return (
    <header className="public-header">
      <div className="public-nav-inner">
        <Link to="/" className="brand-lockup" aria-label="Wavebuy home">
          <span className="brand-symbol">w</span>
          <span>wavebuy<span className="brand-period">.</span></span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => (
            <a key={link.href} href={link.href}>{link.label}</a>
          ))}
        </nav>

        <div className="desktop-nav-actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardPath} className="nav-login">Dashboard</Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoading}
                className="nav-login"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login">Log in</Link>
              <Link to="/register" className="nav-cta">Open your store <ArrowUpRight size={16} /></Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            className="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            aria-label="Mobile navigation"
          >
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}</a>
            ))}
            {isAuthenticated ? (
              <>
                <Link to={dashboardPath} onClick={() => setMenuOpen(false)}>Dashboard</Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoading}
                  className="mobile-nav-logout"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)}>Log in</Link>
                <Link to="/register" className="mobile-nav-cta" onClick={() => setMenuOpen(false)}>Open your store <ArrowUpRight size={16} /></Link>
              </>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default PublicNavbar;
