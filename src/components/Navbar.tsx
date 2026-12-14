import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { ActivePage } from '../types/skillswap';
import { SkillSwapLogo } from './SkillSwapLogo';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
}

const NAV_ITEMS: Array<{ id: ActivePage; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'marketplace', label: 'Marketplace' },
  { id: 'wallet', label: 'Wallet' },
  { id: 'sessions', label: 'My Sessions' },
  { id: 'mentor', label: 'Mentor Desk' },
];

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (page: ActivePage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b border-[#202124]/12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202124] rounded-md"
          aria-label="SkillSwap Home"
        >
          <SkillSwapLogo size={30} />
          <span className="font-display text-lg font-extrabold tracking-tight text-[#202124]">
            SkillSwap
          </span>
        </button>

        {/* Primary navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-6"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative px-1.5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202124] rounded-md ${
                  isActive
                    ? 'text-[#202124]'
                    : 'text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 -bottom-[1px] h-[3px] bg-[#202124] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Auth actions & mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleNavClick('signin')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'signin'
                  ? 'bg-[#FFE18A] border border-[#202124]/20 text-[#202124]'
                  : 'text-[#202124] hover:bg-[#FFF9F3]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('signup')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                activePage === 'signup'
                  ? 'bg-[#202124] text-[#FFFFFF] ring-2 ring-[#202124]/20'
                  : 'bg-[#202124] text-[#FFFFFF] hover:bg-[#33353a]'
              }`}
            >
              Sign Up
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border border-[#202124]/15 text-[#202124] hover:bg-[#FFF9F3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202124]"
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#202124]/12 bg-[#FFFFFF] px-4 py-3 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#202124] text-[#FFFFFF]'
                    : 'text-[#202124] hover:bg-[#FFF9F3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-[#202124]/10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleNavClick('signin')}
              className={`flex-1 px-4 py-2.5 rounded-lg border border-[#202124]/15 text-xs font-bold ${
                activePage === 'signin'
                  ? 'bg-[#FFE18A] text-[#202124]'
                  : 'bg-[#FFF9F3] text-[#202124]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('signup')}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#202124] text-[#FFFFFF] text-xs font-bold"
            >
              Sign Up
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}

