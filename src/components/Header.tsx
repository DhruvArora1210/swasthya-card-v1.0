import React, { useState, useEffect, useCallback } from 'react';
import {
  Shield,
  QrCode,
  Building2,
  FileCheck2,
  Radio,
  UserCheck,
  Languages,
  History,
  AlertOctagon,
  HeartPulse,
  ChevronDown,
  Info,
  LogOut,
  LogIn,
  UserPlus,
  User,
  Pill,
  BookOpen,
  Bell,
  CheckCircle2,
  ExternalLink,
  Database
} from 'lucide-react';
import { RoleView, LanguageCode, Patient, UserAccount, NotificationItem } from '../types';
import { DemoInfoModal } from './DemoInfoModal';
import { AuthService } from '../services/authService';

interface HeaderProps {
  currentRole: RoleView;
  onSelectRole: (role: RoleView) => void;
  language: LanguageCode;
  onToggleLanguage: () => void;
  activePatient: Patient | null;
  currentUser: UserAccount | null;
  onOpenAuthModal: (mode?: 'login' | 'register') => void;
  onLogout: () => void;
  onOpenEmergencyModal: () => void;
  onOpenAuditModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onSelectRole,
  language,
  onToggleLanguage,
  activePatient,
  currentUser,
  onOpenAuthModal,
  onLogout,
  onOpenEmergencyModal,
  onOpenAuditModal,
}) => {
  const [isDemoInfoOpen, setIsDemoInfoOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const isHindi = language === 'hi';

  const loadNotifications = useCallback(async () => {
    if (!activePatient) return;
    try {
      const res = await AuthService.getPatientNotifications();
      setNotifications(res.notifications || []);
    } catch {
      // Fallback empty
    }
  }, [activePatient]);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 8000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    try {
      await Promise.all(
        notifications.filter((n) => !n.isRead).map((n) => AuthService.markNotificationRead(n.id))
      );
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const handleNotificationClick = async (notif: NotificationItem) => {
    try {
      await AuthService.markNotificationRead(notif.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
      );
    } catch {}

    if (notif.type === 'CONSENT_REQUESTED' || notif.consentId) {
      onSelectRole('patient');
      setIsNotificationsOpen(false);
    } else if (notif.type === 'RECORD_CREATED' || notif.recordId) {
      onSelectRole('patient');
      setIsNotificationsOpen(false);
    }
  };

  return (
    <header id="main-app-header" className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-sm">
      {/* Top micro-bar for Government / Public-health context & Demo Mode Transparency */}
      <div className="bg-slate-950 px-4 py-1.5 border-b border-slate-800/80 text-[11px] text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-medium text-slate-300">
              {isHindi ? 'आयुष्मान भारत डिजिटल मिशन (ABDM) एडॉप्शन एवं इंटेलिजेंस लेयर' : 'India ABDM Ecosystem Adoption & Intelligence Layer'}
            </span>
            <span className="hidden sm:inline text-slate-600">|</span>
            <button
              id="header-demo-info-badge-btn"
              onClick={() => setIsDemoInfoOpen(true)}
              className="inline-flex items-center gap-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 px-2 py-0.5 rounded text-[10px] font-semibold border border-amber-500/40 transition cursor-pointer"
              title="Click to view Demo & Architecture transparency notes"
            >
              <Info className="w-3 h-3 text-amber-400" />
              <span>DEMO MODE • SIMULATED DATA</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="header-audit-trail-btn"
              onClick={onOpenAuditModal}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition cursor-pointer"
              title="View ABDM Consent & Emergency Break-Glass Audit Trail"
            >
              <History className="w-3.5 h-3.5 text-blue-400" />
              <span>{isHindi ? 'सहमति एवं एक्सेस ऑडिट' : 'Consent & Access Audit'}</span>
            </button>

            <button
              id="header-language-toggle-btn"
              onClick={onToggleLanguage}
              className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-0.5 rounded border border-slate-700 text-[11px] transition cursor-pointer"
            >
              <Languages className="w-3 h-3 text-amber-400" />
              <span className="font-semibold">{isHindi ? 'English' : 'हिन्दी'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Branding & Navigation Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Brand identity */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-md ring-1 ring-white/10 shrink-0">
                <HeartPulse className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-white uppercase">
                    Swasthya Card
                  </h1>
                  <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30 uppercase tracking-wider">
                    v2.4 MVP
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  {isHindi ? '"एक कार्ड। एक स्वास्थ्य। एक भारत।"' : '"One Card. One Health. One India."'}
                </p>
              </div>
            </div>

            {/* Quick emergency button on mobile */}
            <div className="lg:hidden flex items-center gap-2">
              <button
                id="header-mobile-emergency-btn"
                onClick={onOpenEmergencyModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold shadow transition cursor-pointer"
              >
                <AlertOctagon className="w-4 h-4" />
                <span>QR</span>
              </button>
            </div>
          </div>

          {/* Navigation Role Tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            <button
              id="nav-tab-patient"
              onClick={() => onSelectRole('patient')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                currentRole === 'patient'
                  ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>{isHindi ? 'मरीज़ डैशबोर्ड' : 'Patient App'}</span>
            </button>

            <button
              id="nav-tab-emergency-responder"
              onClick={() => onSelectRole('emergency-responder')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                currentRole === 'emergency-responder'
                  ? 'bg-rose-700 text-white shadow-sm ring-1 ring-rose-400'
                  : 'text-rose-300 hover:bg-rose-950/50 hover:text-rose-200'
              }`}
            >
              <AlertOctagon className="w-4 h-4 text-rose-400" />
              <span>{isHindi ? 'आपातकालीन ब्रेक-ग्लास' : 'Emergency Triage'}</span>
            </button>

            <button
              id="nav-tab-hospital-portal"
              onClick={() => onSelectRole('hospital-portal')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                currentRole === 'hospital-portal'
                  ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>{isHindi ? 'अस्पताल पोर्टल' : 'Hospital Dashboard'}</span>
            </button>

            <button
              id="nav-tab-schemes-engine"
              onClick={() => onSelectRole('schemes-engine')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                currentRole === 'schemes-engine'
                  ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              <span>{isHindi ? 'सरकारी योजनाएं' : 'Govt Schemes'}</span>
            </button>

            <button
              id="nav-tab-health-alerts"
              onClick={() => onSelectRole('health-alerts')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                currentRole === 'health-alerts'
                  ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-400'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Radio className="w-4 h-4 text-amber-400" />
              <span>{isHindi ? 'स्वास्थ्य अलर्ट' : 'Health Alerts'}</span>
            </button>

            <button
              id="nav-tab-medicine-locator"
              onClick={() => onSelectRole('medicine-locator')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                currentRole === 'medicine-locator'
                  ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-400'
                  : 'text-emerald-300 hover:bg-emerald-950/40 hover:text-emerald-200'
              }`}
            >
              <Pill className="w-4 h-4 text-emerald-400" />
              <span>{isHindi ? 'दवा लोकेटर' : 'Medicine Locator'}</span>
            </button>

            <button
              id="nav-tab-health-intelligence"
              onClick={() => onSelectRole('health-intelligence')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                currentRole === 'health-intelligence'
                  ? 'bg-teal-600 text-white shadow-sm ring-1 ring-teal-400'
                  : 'text-teal-300 hover:bg-teal-950/40 hover:text-teal-200'
              }`}
            >
              <Database className="w-4 h-4 text-teal-400" />
              <span>{isHindi ? 'स्वास्थ्य आसूचना' : 'Health Intelligence'}</span>
            </button>
          </nav>

          {/* Right controls: Authenticated Patient Badge & Emergency QR Trigger */}
          <div className="flex items-center gap-2 justify-end">
            {/* Real-time Patient Notification Bell */}
            {activePatient && (
              <div className="relative">
                <button
                  id="header-notifications-bell-btn"
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative p-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg text-slate-300 hover:text-white transition cursor-pointer"
                  title="ABDM Consent & Clinical Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-black flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Drawer */}
                {isNotificationsOpen && (
                  <div
                    id="header-notifications-dropdown"
                    className="absolute right-0 mt-1 w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-4 z-50 animate-fade-in space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-blue-400" />
                        <h4 className="font-bold text-xs text-white uppercase tracking-wider">
                          ABDM Notifications ({notifications.length})
                        </h4>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[11px] text-blue-400 hover:underline font-semibold cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-slate-400 text-center py-6 text-xs">No notifications yet.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            id={`notification-item-${notif.id}`}
                            onClick={() => handleNotificationClick(notif)}
                            className={`p-3 rounded-xl border text-xs transition cursor-pointer space-y-1 ${
                              notif.isRead
                                ? 'bg-slate-800/60 border-slate-800 text-slate-300'
                                : 'bg-blue-950/40 border-blue-600/40 text-white font-medium'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                  notif.type === 'CONSENT_REQUESTED'
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                    : notif.type === 'RECORD_CREATED'
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                    : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                                }`}
                              >
                                {notif.type.replace('_', ' ')}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {new Date(notif.createdAt || notif.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <h5 className="font-bold text-xs text-white">{notif.title}</h5>
                            <p className="text-[11px] text-slate-300 leading-normal">{notif.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Authenticated User Status or Sign In Button */}
            {activePatient ? (
              <div className="relative">
                <button
                  id="header-user-account-btn"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 transition cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-white text-[11px] font-bold">
                    {activePatient.fullName.charAt(0)}
                  </div>
                  <div className="text-left hidden sm:block max-w-[120px]">
                    <div className="font-semibold text-white truncate text-xs">{activePatient.fullName}</div>
                    <div className="text-[10px] text-slate-400 truncate">{activePatient.phone}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div
                    id="header-user-dropdown-menu"
                    className="absolute right-0 mt-1 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-xl py-1 z-50 animate-fade-in"
                  >
                    <div className="px-3.5 py-2 border-b border-slate-700/80">
                      <div className="text-xs font-bold text-white truncate">{activePatient.fullName}</div>
                      <div className="text-[11px] text-emerald-400 font-mono mt-0.5 truncate">{activePatient.abhaId}</div>
                    </div>
                    <button
                      id="dropdown-switch-account-btn"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenAuthModal('login');
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-700 flex items-center gap-2 cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-blue-400" />
                      <span>{isHindi ? 'खाता बदलें (Switch Account)' : 'Switch Account / Log in'}</span>
                    </button>
                    <button
                      id="dropdown-register-new-btn"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenAuthModal('register');
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-700 flex items-center gap-2 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{isHindi ? 'नया मरीज जोड़ें' : 'Register New Patient'}</span>
                    </button>
                    <button
                      id="dropdown-logout-btn"
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-rose-300 hover:bg-rose-950/40 border-t border-slate-700 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5 text-rose-400" />
                      <span>{isHindi ? 'लॉगआउट करें' : 'Sign Out'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="header-signin-btn"
                onClick={() => onOpenAuthModal('login')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-sm border border-blue-400/40 transition cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{isHindi ? 'लॉगिन / रजिस्टर' : 'Sign In / Register'}</span>
              </button>
            )}

            {/* Prominent Emergency QR Trigger button */}
            <button
              id="header-desktop-emergency-qr-btn"
              onClick={onOpenEmergencyModal}
              className="hidden lg:inline-flex items-center gap-2 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg shadow-sm border border-rose-400/40 transition-all cursor-pointer animate-pulse-slow"
              title="Show Secure Emergency QR (Break-Glass Access)"
            >
              <QrCode className="w-4 h-4" />
              <span>{isHindi ? 'आपातकालीन QR' : 'Emergency QR'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Demo Architecture Modal */}
      <DemoInfoModal isOpen={isDemoInfoOpen} onClose={() => setIsDemoInfoOpen(false)} />
    </header>
  );
};
