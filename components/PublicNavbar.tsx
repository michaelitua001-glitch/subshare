import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Infinity as InfinityIcon, Menu, X } from 'lucide-react';

const PublicNavbar: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navLinks = [
        { label: 'Marketplace', path: '/public-marketplace' },
        { label: 'How it works', path: '/how-it-works' },
        { label: 'Pricing', path: '/pricing' },
    ];

    const isActive = (path: string) => location.pathname === path;

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0B0A15]/80 backdrop-blur-md border-b border-white/5 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-purple-400 flex items-center justify-center shadow-lg shadow-primary/20">
                        <InfinityIcon className="text-white w-5 h-5" />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-white">SubShare</span>
                </div>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
                    {navLinks.map((link) => (
                        <button
                            key={link.path}
                            onClick={() => navigate(link.path)}
                            className={`hover:text-white transition-colors ${isActive(link.path) ? 'text-white' : ''}`}
                        >
                            {link.label}
                        </button>
                    ))}
                </div>

                <div className="hidden md:flex items-center gap-4">
                    <button
                        onClick={() => navigate('/auth')}
                        className="text-sm font-medium text-white hover:text-primary transition-colors"
                    >
                        Log In
                    </button>
                    <button
                        onClick={() => navigate('/auth')}
                        className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-sm font-bold shadow-[0_0_20px_rgba(71,37,244,0.4)] transition-all transform hover:scale-105 active:scale-95"
                    >
                        Get Started
                    </button>
                </div>

                {/* Mobile Menu Toggle */}
                <div className="md:hidden flex items-center gap-4">
                    <button onClick={() => navigate('/auth')} className="text-sm font-bold text-white bg-white/10 px-4 py-2 rounded-lg hover:bg-white/20 transition-colors">Log In</button>
                    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gray-300 hover:text-white p-1">
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Nav Dropdown */}
            {mobileMenuOpen && (
                <div className="md:hidden absolute top-20 left-0 right-0 bg-[#0B0A15] border-b border-white/10 p-6 flex flex-col gap-4 animate-[fadeIn_0.2s] shadow-2xl">
                    {navLinks.map((link) => (
                        <button
                            key={link.path}
                            onClick={() => { navigate(link.path); setMobileMenuOpen(false); }}
                            className="text-left text-lg font-medium text-gray-300 hover:text-white py-2 border-b border-white/5"
                        >
                            {link.label}
                        </button>
                    ))}
                    <div className="pt-2">
                        <button
                            onClick={() => { navigate('/auth'); setMobileMenuOpen(false); }}
                            className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-center shadow-lg shadow-primary/20 transition-all active:scale-95"
                        >
                            Get Started
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default PublicNavbar;
