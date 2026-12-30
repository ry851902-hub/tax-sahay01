import { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { BotanicalHouseIcon } from './BotanicalHouseIcon';
import { LanguageSelector } from './LanguageSelector';

interface NavbarProps {
  onOpenChat?: () => void;
}

export function Navbar({ onOpenChat }: NavbarProps) {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/guide', label: t.nav.guide, end: false },
    { to: '/survey/before', label: t.nav.beforeSurvey, end: false },
    { to: '/survey/after', label: t.nav.afterSurvey, end: false },
    { to: '/feedback', label: t.nav.feedback, end: false },
    { to: '/poster', label: t.nav.poster, end: false },
  ];

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 bg-canvas/90 backdrop-blur-md border-b border-line">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Zone */}
        <Link
          to="/"
          onClick={closeMenu}
          className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic focus-visible:ring-offset-2 rounded-xl"
        >
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-[12px] bg-civic text-canvas flex items-center justify-center shrink-0 shadow-[0_6px_16px_-6px_rgba(20,83,45,0.45)]"
          >
            <BotanicalHouseIcon className="w-5 h-5" />
          </span>
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-ink whitespace-nowrap">
            {t.common.brandName}
          </span>
        </Link>

        {/* Desktop Nav Links — clean editorial typography */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `text-xs xl:text-sm font-medium px-3 py-2 rounded-xl transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic ${
                  isActive
                    ? 'text-civic font-semibold bg-civic-soft'
                    : 'text-body hover:text-civic hover:bg-canvas-warm/70'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {onOpenChat && (
            <button
              type="button"
              onClick={onOpenChat}
              className="hidden xl:inline-flex items-center gap-1.5 nb-btn-sm bg-civic text-white hover:bg-civic-hover px-3.5 py-2 min-h-[40px] text-xs font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic focus-visible:ring-offset-2"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{t.chatbot.launcherLabel}</span>
            </button>
          )}
          <LanguageSelector />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.common.closeMenu : t.common.openMenu}
            className="lg:hidden min-w-[40px] min-h-[40px] rounded-xl bg-white border border-line inline-flex items-center justify-center text-ink hover:bg-civic-soft hover:text-civic transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-civic shadow-xs"
          >
            {mobileOpen ? <X className="w-5 h-5" strokeWidth={2} /> : <Menu className="w-5 h-5" strokeWidth={2} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-line bg-white px-4 py-4 shadow-[0_18px_36px_-16px_rgba(28,25,23,0.12)]"
        >
          <ul className="space-y-1.5">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex items-center min-h-[46px] px-4 py-2.5 rounded-xl text-sm leading-relaxed transition-colors ${
                      isActive
                        ? 'bg-civic-soft text-civic font-semibold'
                        : 'text-ink font-medium hover:bg-canvas'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            {onOpenChat && (
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    onOpenChat();
                  }}
                  className="w-full flex items-center gap-2 min-h-[46px] px-4 py-2.5 rounded-xl bg-civic text-white hover:bg-civic-hover text-sm font-semibold cursor-pointer transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>{t.chatbot.launcherLabel}</span>
                </button>
              </li>
            )}
            <li className="pt-2 mt-2 border-t border-line">
              <NavLink
                to="/admin/login"
                onClick={closeMenu}
                className="flex items-center min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-muted hover:text-civic hover:bg-canvas transition-colors"
              >
                {t.footer.adminLoginLink}
              </NavLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
