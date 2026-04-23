import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Leaf, Sun, Wind, Waves, Factory } from 'lucide-react';
import SectionLabel from '../components/SectionLabel';
import Button from '../components/Button';
import Card from '../components/Card';

const Landing = () => {
  const [stats, setStats] = useState({
    totalCredits: '0',
    totalRetired: '0',
    totalCarbon: '0',
    activeListings: '0',
  });
  const [revealedSections, setRevealedSections] = useState({});

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealedSections((prev) => ({
              ...prev,
              [entry.target.dataset.section]: true,
            }));
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.scroll-reveal').forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Fetch stats from contract (mock for now)
  useEffect(() => {
    // In production, fetch from blockchain
    setStats({
      totalCredits: '1,247',
      totalRetired: '892',
      totalCarbon: '2.4M',
      activeListings: '156',
    });
  }, []);

  const features = [
    {
      number: '01',
      title: 'Mint Carbon Credits',
      description: 'Tokenize verified carbon offset projects on the blockchain with full transparency and traceability.',
      icon: <Leaf size={32} />,
    },
    {
      number: '02',
      title: 'Trade on Marketplace',
      description: 'Buy and sell carbon credits in a transparent marketplace with real-time pricing and verification.',
      icon: <CheckCircle size={32} />,
    },
    {
      number: '03',
      title: 'Verify & Audit',
      description: 'Complete audit trail with IPFS-stored verification documents and immutable ownership history.',
      icon: <Factory size={32} />,
    },
  ];

  const projectTypes = [
    { name: 'Reforestation', icon: <Leaf size={24} />, color: 'bg-green-100' },
    { name: 'Solar Energy', icon: <Sun size={24} />, color: 'bg-yellow-100' },
    { name: 'Wind Power', icon: <Wind size={24} />, color: 'bg-blue-100' },
    { name: 'Ocean Conservation', icon: <Waves size={24} />, color: 'bg-cyan-100' },
    { name: 'Methane Capture', icon: <Factory size={24} />, color: 'bg-purple-100' },
  ];

  const trustedCompanies = [
    'ClimateFirst', 'EcoTech', 'GreenFuture', 'CarbonZero',
    'NetNeutral', 'EarthWise', 'SustainCo', 'BioOffset',
  ];

  return (
    <div className="pt-20">
      {/* Announcement Banner */}
      <div className="bg-forest-green text-cream py-3 text-center text-sm">
        <span className="inline-flex items-center gap-2">
          Now live on Polygon Mumbai testnet
          <ArrowRight size={16} />
        </span>
      </div>

      {/* Hero Section */}
      <section className="bg-forest-green text-white py-24 md:py-32">
        <div className="max-w-content mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="scroll-reveal" data-section="hero-text">
              <h1
                className="text-white mb-6"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Go from climate goal to climate action.
              </h1>
              <p
                className="text-lg mb-8 text-text-light"
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                Blockchain-backed carbon credit management for transparent,
                verifiable, and permanent carbon offsets.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/dashboard">
                  <Button showArrow>Get started</Button>
                </Link>
                <Link to="/marketplace">
                  <Button variant="secondary">Explore Marketplace</Button>
                </Link>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="scroll-reveal" data-section="hero-visual">
              <div className="relative">
                <div className="aspect-square bg-sage-green/20 rounded-full flex items-center justify-center">
                  <div className="grid grid-cols-2 gap-4 p-8">
                    <div className="bg-sage-green/30 p-6 rounded-sm">
                      <Leaf className="text-medium-green" size={48} />
                    </div>
                    <div className="bg-sage-green/30 p-6 rounded-sm flex items-center justify-center">
                      <Sun className="text-medium-green" size={48} />
                    </div>
                    <div className="bg-sage-green/30 p-6 rounded-sm flex items-center justify-center">
                      <Wind className="text-medium-green" size={48} />
                    </div>
                    <div className="bg-sage-green/30 p-6 rounded-sm flex items-center justify-center">
                      <Waves className="text-medium-green" size={48} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip / Logo Marquee */}
      <section className="bg-white py-16 border-b border-sage-dark">
        <div className="max-w-content mx-auto px-6 lg:px-8">
          <SectionLabel text="Trusted by leading organizations" />
          <p
            className="font-serif text-2xl mt-3 mb-10 text-forest-green"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Powering carbon markets worldwide
          </p>

          {/* Logo Marquee */}
          <div className="relative overflow-hidden">
            <div className="flex animate-marquee">
              {[...trustedCompanies, ...trustedCompanies].map((company, idx) => (
                <div
                  key={idx}
                  className="flex-shrink-0 px-8 text-text-muted font-serif text-xl"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {company}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What We Do Section */}
      <section className="py-24 bg-cream">
        <div className="max-w-content mx-auto px-6 lg:px-8">
          <SectionLabel text="WHAT WE DO" />
          <h2
            className="mt-4 mb-12"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Blockchain-backed solutions for carbon management
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <Card
                key={idx}
                className="scroll-reveal"
                data-section={`feature-${idx}`}
                clickable
              >
                <span className="text-6xl text-sage-dark/30 font-serif block mb-4">
                  {feature.number}
                </span>
                <div className="text-medium-green mb-4">{feature.icon}</div>
                <h3
                  className="font-serif text-xl text-forest-green mb-3"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {feature.title}
                </h3>
                <p className="text-text-muted text-sm leading-relaxed mb-4">
                  {feature.description}
                </p>
                <a
                  href="#"
                  className="text-medium-green text-sm font-medium inline-flex items-center gap-1 hover:gap-2 transition-all"
                >
                  Learn more <ArrowRight size={16} />
                </a>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-forest-green text-white">
        <div className="max-w-content mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: stats.totalCredits, label: 'Credits Minted' },
              { number: stats.totalRetired, label: 'Credits Retired' },
              { number: stats.totalCarbon, label: 'Tonnes CO₂ Offset' },
              { number: stats.activeListings, label: 'Active Listings' },
            ].map((stat, idx) => (
              <div
                key={idx}
                className="text-center scroll-reveal"
                data-section={`stat-${idx}`}
              >
                <p
                  className="text-5xl md:text-6xl font-serif mb-2"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {stat.number}
                </p>
                <p className="text-sm text-text-light uppercase tracking-wider">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Blockchain Section */}
      <section className="py-24 bg-cream">
        <div className="max-w-content mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16">
            {/* Left: Sticky Text */}
            <div className="scroll-reveal sticky top-32 h-fit" data-section="why-blockchain-text">
              <SectionLabel text="WHY BLOCKCHAIN" />
              <h2
                className="mt-4 mb-6"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Transparency you can verify
              </h2>
              <p className="text-text-muted mb-8">
                Traditional carbon markets suffer from opacity and double-counting.
                Our blockchain solution ensures every credit is unique, traceable,
                and permanently recorded.
              </p>
              <Link to="/audit">
                <Button showArrow>Explore Audit Trail</Button>
              </Link>
            </div>

            {/* Right: Feature Rows */}
            <div className="space-y-6">
              {[
                {
                  title: 'Immutable Records',
                  description: 'Every transaction permanently stored on blockchain, impossible to alter or delete.',
                },
                {
                  title: 'Full Ownership History',
                  description: 'Track every owner from minting to retirement with complete transparency.',
                },
                {
                  title: 'IPFS Verification',
                  description: 'Verification documents stored on decentralized IPFS for permanent access.',
                },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="scroll-reveal py-6 border-b border-sage-dark"
                  data-section={`why-feature-${idx}`}
                >
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-sage-green flex items-center justify-center">
                      <CheckCircle size={24} className="text-medium-green" />
                    </div>
                    <div>
                      <h3 className="font-medium text-forest-green mb-2">
                        {item.title}
                      </h3>
                      <p className="text-text-muted text-sm">{item.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Project Types Section */}
      <section className="py-24 bg-sage-green">
        <div className="max-w-content mx-auto px-6 lg:px-8">
          <SectionLabel text="SUPPORTED PROJECTS" />
          <h2
            className="mt-4 mb-12"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Diverse carbon offset initiatives
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {projectTypes.map((type, idx) => (
              <div
                key={idx}
                className="scroll-reveal bg-white p-6 border border-sage-dark text-center hover:border-medium-green transition-colors"
                data-section={`project-${idx}`}
              >
                <div className={`${type.color} w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center`}>
                  {type.icon}
                </div>
                <p className="text-sm font-medium text-forest-green">
                  {type.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-24 bg-white">
        <div className="max-w-content mx-auto px-6 lg:px-8">
          <div className="scroll-reveal max-w-3xl mx-auto text-center" data-section="testimonial">
            <span className="text-8xl text-sage-dark/30 font-serif block mb-6">"</span>
            <blockquote
              className="font-serif text-2xl md:text-3xl text-forest-green mb-8 leading-relaxed"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Every carbon credit is verified, traceable, and permanent — this is
              how the carbon market should work.
            </blockquote>
            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 rounded-full bg-sage-green"></div>
              <div className="text-left">
                <p className="font-medium text-forest-green">Dr. Sarah Chen</p>
                <p className="text-sm text-text-muted">Climate Science Director, EcoTech</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-cream">
        <div className="max-w-content mx-auto px-6 lg:px-8 text-center">
          <div className="scroll-reveal max-w-2xl mx-auto" data-section="cta">
            <SectionLabel text="GET STARTED" />
            <h2
              className="mt-4 mb-6"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Ready to make an impact?
            </h2>
            <p className="text-text-muted mb-8">
              Join the blockchain-backed carbon credit revolution. Mint, trade, and
              retire verified carbon offsets today.
            </p>
            <Link to="/dashboard">
              <Button showArrow>Start Your Journey</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
