import { Link } from "react-router-dom";
import { ArrowUpRight, UserRoundPlus, PanelsTopLeft, PackageCheck } from "lucide-react";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, viewportSettings } from "./homeAnimations";

const steps = [
  { number: "01", icon: UserRoundPlus, title: "Create your account", text: "Set up your Wavebuy account in a few simple steps." },
  { number: "02", icon: PanelsTopLeft, title: "Make it yours", text: "Add your products and shape your storefront around your brand." },
  { number: "03", icon: PackageCheck, title: "Start taking orders", text: "Share your store and manage orders as they come in." },
];

const HowItWorksSection = () => (
  <section id="how-it-works" className="steps-section">
    <div className="section-container">
      <motion.div className="steps-heading" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        <h2>From idea to<br /><span>open for business.</span></h2>
        <p>A clear path from your first sign-in to your first order.</p>
      </motion.div>
      <motion.div className="steps-list" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportSettings}>
        {steps.map(({ number, icon: Icon, title, text }) => (
          <motion.article className="step-item" variants={fadeUp} key={number}>
            <div className="step-number">{number}</div>
            <Icon className="step-icon" size={30} strokeWidth={1.55} />
            <h3>{title}</h3>
            <p>{text}</p>
          </motion.article>
        ))}
      </motion.div>
      <Link to="/register" className="steps-link">Start building <ArrowUpRight size={17} /></Link>
    </div>
  </section>
);

export default HowItWorksSection;
