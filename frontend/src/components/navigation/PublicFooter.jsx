import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const PublicFooter = () => (
  <footer className="public-footer">
    <div className="footer-main">
      <div>
        <Link to="/" className="brand-lockup footer-brand"><span className="brand-symbol">w</span><span>wavebuy<span className="brand-period">.</span></span></Link>
        <p>Make something worth coming back to.</p>
      </div>
      <div className="footer-links">
        <Link to="/">Home</Link><a href="/#platform">Platform</a><a href="/#storefront">Storefront</a><a href="/#how-it-works">How it works</a><Link to="/login">Log in</Link>
      </div>
      <Link to="/register" className="footer-start">Start selling <ArrowUpRight size={16} /></Link>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Wavebuy. All rights reserved.</span><span>Built for the next generation of businesses.</span></div>
  </footer>
);

export default PublicFooter;
