import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { motion } from "framer-motion";
import { fadeUp, fadeIn, viewportSettings } from "./homeAnimations";

const features = ["Products and inventory in one place", "Order and customer management", "Paystack payment integration", "Delivery zones and fees"];

const MerchantToolsSection = () => (
  <section className="merchant-section">
    <div className="section-container merchant-layout">
      <motion.div className="merchant-image" variants={fadeIn} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        <img src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=88" alt="Carefully packed orders ready for dispatch" loading="lazy" />
        <div className="merchant-image-stamp"><span>W.</span><small>THE BUSINESS<br />BEHIND THE BRAND</small></div>
      </motion.div>
      <motion.div className="merchant-copy" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        <h2>Less admin.<br /><span>More momentum.</span></h2>
        <p>Running your store should feel clear, not complicated. Keep the everyday work connected and make decisions with confidence.</p>
        <ul>{features.map((feature) => <li key={feature}><Check size={17} />{feature}</li>)}</ul>
        <Link to="/register" className="inline-link">Take control of your store <ArrowUpRight size={17} /></Link>
      </motion.div>
    </div>
  </section>
);

export default MerchantToolsSection;
