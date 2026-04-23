import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-forest-green text-text-light">
      <div className="max-w-content mx-auto px-6 lg:px-8 py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          {/* Logo & About Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block mb-6">
              <span
                className="font-serif text-2xl text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                CarbonChain
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-6 max-w-sm">
              Blockchain-backed carbon credit management for a transparent and
              verifiable climate future.
            </p>
          </div>

          {/* Solutions Column */}
          <div>
            <h4 className="text-white font-medium text-sm mb-4 uppercase tracking-wider">
              Solutions
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/marketplace" className="hover:text-white transition-colors">
                  Marketplace
                </Link>
              </li>
              <li>
                <Link to="/mint" className="hover:text-white transition-colors">
                  Mint Credits
                </Link>
              </li>
              <li>
                <Link to="/audit" className="hover:text-white transition-colors">
                  Verification
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Services Column */}
          <div>
            <h4 className="text-white font-medium text-sm mb-4 uppercase tracking-wider">
              Services
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Project Development
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Verification Services
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Consulting
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  API Access
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h4 className="text-white font-medium text-sm mb-4 uppercase tracking-wider">
              Newsletter
            </h4>
            <p className="text-sm mb-4">
              Stay updated with the latest in carbon markets.
            </p>
            <form className="flex flex-col space-y-3" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email"
                className="input bg-cream border-sage-dark text-forest-green placeholder-text-muted"
              />
              <button
                type="submit"
                className="btn-primary justify-center text-sm"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-sage-dark">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs" style={{ fontFamily: "'DM Sans', sans-serif" }}>
              &copy; 2025 CarbonChain. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 text-xs">
              <Link to="#" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="#" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link to="#" className="hover:text-white transition-colors">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
