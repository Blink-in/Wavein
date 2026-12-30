import { motion } from "framer-motion";
import { Boxes, CreditCard, ChartNoAxesCombined } from "lucide-react";
import { fadeUp, staggerContainer, viewportSettings } from "./homeAnimations";

const benefits = [
  {
    number: "01",
    icon: Boxes,
    title: "A store that feels like yours.",
    description: "Bring your brand to life with a storefront built around the products you love to sell.",
  },
  {
    number: "02",
    icon: CreditCard,
    title: "A simpler way to get paid.",
    description: "Accept online payments through Paystack and keep each order connected to your store.",
  },
  {
    number: "03",
    icon: ChartNoAxesCombined,
    title: "Your business in view.",
    description: "Keep products, orders and customers organised from one clear merchant workspace.",
  },
];

const BenefitsSection = () => (
  <section id="platform" className="benefits-section">
    <div className="section-container">
      <motion.div
        className="benefits-heading"
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={viewportSettings}
      >
        <h2>All the moving parts.<br /><span>One beautiful place.</span></h2>
        <p>Spend less time juggling tools and more time building something people want to come back to.</p>
      </motion.div>

      <motion.div
        className="benefits-list"
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewportSettings}
      >
        {benefits.map(({ number, icon: Icon, title, description }) => (
          <motion.article className="benefit-item" variants={fadeUp} key={number}>
            <div className="benefit-topline"><span>{number}</span><Icon size={25} strokeWidth={1.65} /></div>
            <h3>{title}</h3>
            <p>{description}</p>
          </motion.article>
        ))}
      </motion.div>
    </div>
  </section>
);

export default BenefitsSection;
