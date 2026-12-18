import { Link } from 'react-router-dom';

const currentYear = new Date().getFullYear();

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark">S</span>
            <span>ShopEase</span>
          </Link>
          <p>Thoughtful finds for everyday living.</p>
        </div>
        <div className="footer-links">
          <Link to="/products">Shop products</Link>
          <Link to="/about">About us</Link>
          <a href="mailto:hello@shopease.example">Contact</a>
        </div>
        <small>© {currentYear} ShopEase. All rights reserved.</small>
      </div>
    </footer>
  );
}

export default Footer;
