import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { fadeUp, viewportSettings } from "./homeAnimations";

const FinalCTASection = () => (
  <section className="final-cta-section">
    <motion.div className="final-cta-inner" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportSettings}>
      <div><h2>Ready when<br />you are.</h2><p>Give your next big idea a place to grow.</p></div>
      <Link to="/register" className="final-cta-button">Create your store <ArrowUpRight size={19} /></Link>
      <span className="final-cta-wordmark" aria-hidden="true">W.</span>
    </motion.div>
  </section>
);

export default FinalCTASection;
