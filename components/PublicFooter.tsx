import React from 'react';
import { useNavigate } from 'react-router-dom';

const PublicFooter: React.FC = () => {
    const navigate = useNavigate();

    return (
        <footer className="py-12 px-6 border-t border-white/5 text-sm text-gray-500 bg-[#0B0A15]">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
                <p>© {new Date().getFullYear()} SubShare Inc. All rights reserved.</p>
                <div className="flex gap-6 justify-center">
                    <button onClick={() => navigate('/privacy')} className="hover:text-white transition-colors">Privacy</button>
                    <button onClick={() => navigate('/terms')} className="hover:text-white transition-colors">Terms</button>
                    <button onClick={() => navigate('/support')} className="hover:text-white transition-colors">Support</button>
                </div>
            </div>
        </footer>
    );
};

export default PublicFooter;
