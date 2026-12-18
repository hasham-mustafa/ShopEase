import { Link } from 'react-router-dom';

function About() {
  return (
    <div className="page">
      <section className="page-banner">
        <div className="container">
          <span className="eyebrow">A little about us</span>
          <h1>Shopping should feel <span>good.</span></h1>
          <p>We believe the best everyday things are useful, considered, and a joy to bring home.</p>
        </div>
      </section>
      <section className="container about-content section">
        <div className="about-art" aria-hidden="true"><span>✿</span><small>the ShopEase<br />way</small></div>
        <div>
          <span className="eyebrow">Our point of view</span>
          <h2>Less noise. More lovely things.</h2>
          <p>ShopEase is a place to discover practical products chosen for the moments that make up everyday life. We keep the experience simple so you can spend less time searching and more time enjoying what you find.</p>
          <p>From a useful new essential to a small treat for yourself, we're here to make finding a good thing feel easy.</p>
          <Link className="button button-primary" to="/products">Explore the collection</Link>
        </div>
      </section>
    </div>
  );
}

export default About;
