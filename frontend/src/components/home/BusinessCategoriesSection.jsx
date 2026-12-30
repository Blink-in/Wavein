import { motion } from "framer-motion";
import { fadeUp, staggerContainer, viewportSettings } from "./homeAnimations";

const categories = [
  { name: "Fashion", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=88", className: "category-wide" },
  { name: "Beauty", image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=88", className: "" },
  { name: "Technology", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1000&q=88", className: "" },
  { name: "Home & living", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=88", className: "category-wide" },
];

const BusinessCategoriesSection = () => (
  <section className="category-section">
    <div className="section-container">
      <motion.div className="category-heading" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        <h2>Whatever your world<br /><span>looks like.</span></h2>
        <p>From everyday essentials to considered collections, Wavebuy gives every kind of business space to grow.</p>
      </motion.div>
      <motion.div className="category-grid" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        {categories.map((category, index) => (
          <motion.article className={`category-tile ${category.className}`} variants={fadeUp} key={category.name}>
            <img src={category.image} alt={`${category.name} business category`} loading="lazy" />
            <div className="category-overlay" />
            <div className="category-label"><span>0{index + 1}</span><h3>{category.name}</h3></div>
          </motion.article>
        ))}
      </motion.div>
    </div>
  </section>
);

export default BusinessCategoriesSection;
