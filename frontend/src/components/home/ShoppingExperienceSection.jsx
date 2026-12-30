import { motion } from "framer-motion";
import { fadeUp, fadeIn, viewportSettings } from "./homeAnimations";

const ShoppingExperienceSection = () => (
  <section className="customer-section">
    <div className="section-container customer-layout">
      <motion.div className="customer-copy" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        <h2>Good shopping<br /><span>feels effortless.</span></h2>
        <p>Give customers a straightforward way to discover your products, explore your collection and place an order from any device.</p>
        <div className="customer-quote">A thoughtful storefront turns browsing into a reason to come back.</div>
      </motion.div>
      <motion.div className="customer-gallery" variants={fadeIn} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        <div className="customer-gallery-main"><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1100&q=88" alt="Fashion editorial product styling" loading="lazy" /></div>
        <div className="customer-gallery-stack">
          <img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=88" alt="Red sneaker product photograph" loading="lazy" />
          <img src="https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=88" alt="Camera product photograph" loading="lazy" />
        </div>
      </motion.div>
    </div>
  </section>
);

export default ShoppingExperienceSection;
