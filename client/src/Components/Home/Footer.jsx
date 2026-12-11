import React from "react";
import { Link } from "react-router-dom";
import {
  FaLeaf,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
  FaEnvelope,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaHeart,
  FaRecycle,
  FaHandsHelping,
  FaGithub,
} from "react-icons/fa";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white">
      {/* Top Section - Impact Banner */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 bg-emerald-500/20 rounded-full">
                <FaHeart className="w-5 h-5 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-emerald-400">10K+</p>
              <p className="text-sm text-emerald-100/70">Meals Rescued</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 bg-emerald-500/20 rounded-full">
                <FaRecycle className="w-5 h-5 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-emerald-400">500+</p>
              <p className="text-sm text-emerald-100/70">Partner NGOs</p>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 bg-emerald-500/20 rounded-full">
                <FaHandsHelping className="w-5 h-5 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-emerald-400">25K+</p>
              <p className="text-sm text-emerald-100/70">People Fed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-emerald-500 rounded-lg">
                <FaLeaf className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-2xl font-bold tracking-wide">
                FoodSave<span className="text-emerald-400">.</span>
              </h3>
            </div>
            <p className="text-emerald-100/70 text-sm leading-relaxed mb-5">
              Connecting food donors with NGOs to reduce food waste and feed
              communities in need. Every meal saved is a life touched.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#"
                className="p-2.5 bg-white/5 hover:bg-emerald-500 rounded-lg transition-all duration-300 hover:scale-110"
                aria-label="Facebook"
              >
                <FaFacebook className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="p-2.5 bg-white/5 hover:bg-emerald-500 rounded-lg transition-all duration-300 hover:scale-110"
                aria-label="Twitter"
              >
                <FaTwitter className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="p-2.5 bg-white/5 hover:bg-emerald-500 rounded-lg transition-all duration-300 hover:scale-110"
                aria-label="Instagram"
              >
                <FaInstagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="p-2.5 bg-white/5 hover:bg-emerald-500 rounded-lg transition-all duration-300 hover:scale-110"
                aria-label="LinkedIn"
              >
                <FaLinkedin className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="p-2.5 bg-white/5 hover:bg-emerald-500 rounded-lg transition-all duration-300 hover:scale-110"
                aria-label="GitHub"
              >
                <FaGithub className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-base font-semibold mb-4 text-emerald-400">
              Quick Links
            </h4>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-emerald-100/70 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/AvailableDonations"
                  className="text-emerald-100/70 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  Available Donations
                </Link>
              </li>
              <li>
                <Link
                  to="/registration"
                  className="text-emerald-100/70 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  Become a Donor
                </Link>
              </li>
              <li>
                <Link
                  to="/registration"
                  className="text-emerald-100/70 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  Register as NGO
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-emerald-100/70 hover:text-emerald-400 transition-colors duration-200 flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Our Mission */}
          <div>
            <h4 className="text-base font-semibold mb-4 text-emerald-400">
              Our Mission
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="text-emerald-100/70 flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2"></span>
                Reduce food waste globally
              </li>
              <li className="text-emerald-100/70 flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2"></span>
                Fight hunger in communities
              </li>
              <li className="text-emerald-100/70 flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2"></span>
                Connect donors with NGOs
              </li>
              <li className="text-emerald-100/70 flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2"></span>
                Promote sustainable living
              </li>
              <li className="text-emerald-100/70 flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-2"></span>
                Create zero-waste future
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-base font-semibold mb-4 text-emerald-400">
              Get in Touch
            </h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <div className="p-2 bg-emerald-500/20 rounded-lg flex-shrink-0">
                  <FaMapMarkerAlt className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-emerald-100/70">123 FoodSave Street</p>
                  <p className="text-emerald-100/50 text-xs">Peshawar, Pakistan</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="p-2 bg-emerald-500/20 rounded-lg flex-shrink-0">
                  <FaEnvelope className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-emerald-100/70">contact@foodsave.org</p>
                  <p className="text-emerald-100/50 text-xs">We reply within 24hrs</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="p-2 bg-emerald-500/20 rounded-lg flex-shrink-0">
                  <FaPhoneAlt className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-emerald-100/70">+92 300 1234567</p>
                  <p className="text-emerald-100/50 text-xs">Mon-Fri, 9AM - 6PM</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-xs text-emerald-100/60 text-center md:text-left">
              © {currentYear}{" "}
              <span className="font-semibold text-emerald-400">FoodSave</span>.
              All rights reserved.
            </p>
            <div className="flex items-center gap-1 text-xs text-emerald-100/60">
              <span>Made with</span>
              <FaHeart className="w-3 h-3 text-red-400 animate-pulse" />
              <span>for a Zero Hunger World</span>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <Link
                to="#"
                className="text-emerald-100/60 hover:text-emerald-400 transition-colors"
              >
                Privacy Policy
              </Link>
              <span className="text-emerald-100/30">•</span>
              <Link
                to="#"
                className="text-emerald-100/60 hover:text-emerald-400 transition-colors"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;