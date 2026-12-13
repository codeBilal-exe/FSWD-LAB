import heroHomeImage from "../assets/products/hero-home.jpg";

export default function HeroSection() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">THE NORTHSTAR COLLECTION &middot; 2026</p>
        <h1>
          Good things,
          <br />
          <em>well chosen.</em>
        </h1>
        <p className="hero-description">
          Useful objects for everyday life. Thoughtfully made, made to last, and
          a little nicer to come home to.
        </p>
        <a className="hero-link" href="#shop">
          Explore the collection <span>&darr;</span>
        </a>
      </div>
      <div className="hero-visual">
        <img
          src={heroHomeImage}
          alt="A calm, sunlit home filled with considered everyday objects"
        />
        <div className="hero-note">
          <span>01 / 06</span>
          <span>Considered essentials</span>
        </div>
      </div>
      <span className="hero-index">
        OBJECTS FOR EVERYDAY LIVING &middot; EST. 2026
      </span>
    </section>
  );
}
