import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { fadeUp, fadeIn, viewportSettings } from "./homeAnimations";

const StorefrontShowcaseSection = () => (
  <section id="storefront" className="showcase-section">
    <div className="section-container">
      <motion.div className="showcase-heading" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        <div>
          <h2>Your brand deserves<br /><span>the spotlight.</span></h2>
        </div>
        <div className="showcase-intro">
          <p>Give your products a polished home online. Make every visit feel like an introduction to your brand.</p>
          <Link to="/register" className="inline-link">Create your storefront <ArrowUpRight size={17} /></Link>
        </div>
      </motion.div>

      <motion.div className="showcase-composition" variants={fadeIn} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        <div className="showcase-main-image">
          <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1500&q=88" alt="Thoughtfully designed modern retail store" loading="lazy" />
          <div className="showcase-image-caption"><span>01 / YOUR BRAND</span><strong>A storefront with its own point of view.</strong></div>
        </div>
        <div className="showcase-side">
          <div className="showcase-side-image">
            <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=88" alt="Minimal watch product styling" loading="lazy" />
          </div>
          <div className="showcase-side-copy">
            <span>02 / YOUR COLLECTION</span>
            <h3>Make every product count.</h3>
            <p>Present your collection with clarity, consistency and room to breathe.</p>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

export default StorefrontShowcaseSection;
