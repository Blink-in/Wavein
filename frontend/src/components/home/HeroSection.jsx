import { Link } from "react-router-dom";
import { ArrowUpRight, MoveUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import heroProducts from "../../assets/images/wavebuy-hero-products.png";

const HeroSection = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section className="hero-stage">
      <div className="hero-frame">
        <div className="hero-frame-topline" />
        <div className="hero-grid">
          <motion.div
            className="hero-copy"
            initial={reduceMotion ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1>
              Make room for <span>bigger</span> business.
            </h1>
            <p>
              Your products. Your brand. Your own corner of the internet.
              Everything you need to build and run your online store, in one place.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="button-primary">
                Build your store <ArrowUpRight size={18} />
              </Link>
              <a href="#platform" className="button-text">
                Explore Wavebuy <MoveUpRight size={17} />
              </a>
            </div>
            <div className="hero-footnote">
              <span className="hero-footnote-line" />
              <span>Built for ambitious businesses</span>
            </div>
          </motion.div>

          <motion.div
            className="hero-art"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, x: 24 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <img src={heroProducts} alt="A curated collection of products from independent online stores" />
            
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
