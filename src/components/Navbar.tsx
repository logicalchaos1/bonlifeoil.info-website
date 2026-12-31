"use client";

import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, ChevronRight, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import BonlifeLogo from '@/components/BonlifeLogo';
import { cn } from "@/lib/utils";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { pathname } = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isMobileMenuOpen]);

  // Desktop shows the main links in one row and the rest under "Más"; the logo links home.
  const mainLinks = [
    { name: 'Productos', href: '#productos' },
    { name: 'Aceite para Freír', href: '/aceite-para-freir' },
    { name: 'Suministros', href: '/suministros' },
    { name: 'Blog', href: '/blog' },
    { name: 'Contacto', href: '#contacto' },
  ];
  const moreLinks = [
    { name: 'Calculadora de Ahorro', href: '/calculadora-ahorro' },
    { name: 'Referidos', href: '/referidos' },
    { name: 'Chef Partners', href: '/chef-partners' },
    { name: 'Empleos', href: '/empleos' },
  ];
  const navLinks = [{ name: 'Inicio', href: '/' }, ...mainLinks.slice(0, 4), ...moreLinks, mainLinks[4]];

  // The contact form lives on the homepage; elsewhere, go there.
  const goToQuote = () => {
    const el = document.getElementById('contacto');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else window.location.href = '/#contacto';
  };

  const NavItem = ({ link }: { link: typeof navLinks[0] }) => {
    const isRoute = link.href.startsWith('/');
    const isHash = link.href.startsWith('#');
    const className_ = cn(
      "text-sm font-medium whitespace-nowrap transition-colors hover:text-gold",
      isScrolled ? "text-foreground" : "text-white"
    );
    if (isRoute) {
      return <Link to={link.href} className={className_}>{link.name}</Link>;
    }
    // For hash links, navigate to homepage + hash if not already there
    const hashHref = pathname === '/' ? link.href : `/${link.href}`;
    return <a href={hashHref} className={className_}>{link.name}</a>;
  };

  const MobileNavItem = ({ link }: { link: typeof navLinks[0] }) => {
    const isRoute = link.href.startsWith('/');
    const props = {
      className: "text-xl font-bold text-foreground hover:text-primary transition-colors py-2",
      onClick: () => setIsMobileMenuOpen(false),
    };
    if (isRoute) {
      return <Link to={link.href} {...props}>{link.name}</Link>;
    }
    const hashHref = pathname === '/' ? link.href : `/${link.href}`;
    return <a href={hashHref} {...props}>{link.name}</a>;
  };

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-4",
        isScrolled ? "bg-white/80 backdrop-blur-lg shadow-md py-2" : "bg-transparent py-3 md:py-4"
      )}
    >
      <div className="container mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group shrink-0">
          <BonlifeLogo
            variant={isScrolled ? 'gold' : 'light'}
            className={cn("transition-all duration-500", isScrolled ? "text-2xl md:text-3xl" : "text-3xl md:text-4xl")}
          />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden xl:flex flex-1 items-center justify-center gap-7 2xl:gap-9 px-8">
          {mainLinks.slice(0, 4).map((link) => (
            <NavItem key={link.name} link={link} />
          ))}
          <div className="relative group">
            <button
              type="button"
              className={cn(
                "flex items-center gap-1 text-sm font-medium whitespace-nowrap transition-colors hover:text-gold",
                isScrolled ? "text-foreground" : "text-white"
              )}
              aria-haspopup="true"
            >
              Más <ChevronDown size={14} className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
            </button>
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-all absolute left-1/2 -translate-x-1/2 top-full pt-3">
              <div className="min-w-[220px] rounded-xl bg-white shadow-xl border border-border py-2">
                {moreLinks.map((link) => (
                  <Link key={link.name} to={link.href} className="block px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted hover:text-primary whitespace-nowrap">
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <NavItem link={mainLinks[4]} />
        </div>

        <div className="hidden xl:flex items-center gap-5 shrink-0">
          <a 
            href="tel:+18299876764" 
            className={cn(
              "hidden 2xl:flex items-center gap-2 text-sm font-semibold whitespace-nowrap",
              isScrolled ? "text-primary" : "text-white"
            )}
          >
            <Phone size={16} />
            +1 (829) 987-6764
          </a>
          <Button 
            className="bg-gold hover:bg-gold-light text-white rounded-full px-6 shadow-lg hover:shadow-gold/20 transition-all whitespace-nowrap"
            onClick={goToQuote}
          >
            Cotizar Ahora
            <ChevronRight size={16} className="ml-1" />
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          className="xl:hidden p-2 z-50 relative"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? (
            <X className="text-foreground w-6 h-6" />
          ) : (
            <Menu className={cn("w-6 h-6", isScrolled ? "text-foreground" : "text-white")} />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-white transition-transform duration-500 xl:hidden overflow-y-auto",
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex flex-col items-center justify-center min-h-full gap-4 p-8 pt-20">
          <BonlifeLogo variant="gold" className="text-3xl mb-4" />
          
          {navLinks.map((link) => (
            <MobileNavItem key={link.name} link={link} />
          ))}

          <div className="w-full max-w-xs mt-4 space-y-3">
            <a 
              href="tel:+18299876764" 
              className="flex items-center justify-center gap-2 text-primary font-semibold py-3"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Phone size={18} />
              +1 (829) 987-6764
            </a>
            <Button 
              className="w-full bg-primary text-white py-6 text-lg rounded-xl"
              onClick={() => {
                setIsMobileMenuOpen(false);
                goToQuote();
              }}
            >
              Cotizar Ahora
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
