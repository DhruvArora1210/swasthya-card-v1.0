import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  ShieldAlert,
  AlertTriangle,
  Heart,
  Phone,
  Pill,
  Lock,
  ExternalLink,
  Copy,
  Check,
  Printer,
  Sparkles,
  Info,
  RefreshCw,
  Ban,
  Calendar,
  KeyRound,
  ShieldCheck
} from 'lucide-react';
import { Patient } from '../types';
import { generateEmergencyToken, revokeEmergencyToken } from '../services/emergencyService';

interface EmergencyCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  onSimulateBreakGlass: (token: string) => void;
  onTokenUpdated?: (newToken: string) => void;
}

export const EmergencyCardModal: React.FC<EmergencyCardModalProps> = ({
  isOpen,
  onClose,
  patient,
  onSimulateBreakGlass,
  onTokenUpdated,
}) => {
  const [copied, setCopied] = useState(false);
  const [activeToken, setActiveToken] = useState<string>(
    patient?.emergencyProfile?.emergencyToken || 'DEMO-EMG-TOK-9824F1'
  );
  const [currentTokenId, setCurrentTokenId] = useState<string>('emg_tok_init_001');
  const [tokenExpiresAt, setTokenExpiresAt] = useState<string>('2027-08-01T08:00:00Z');
  const [isRevoked, setIsRevoked] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isRevoking, setIsRevoking] = useState<boolean>(false);
  const [expiryOption, setExpiryOption] = useState<number>(365);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Sync token when modal opens
  useEffect(() => {
    if (isOpen) {
      if (patient?.emergencyProfile?.emergencyToken) {
        setActiveToken(patient.emergencyProfile.emergencyToken);
      }
      setIsRevoked(false);
      setStatusMessage(null);
    }
  }, [isOpen, patient]);

  if (!isOpen || !patient) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://swasthya.gov.in';
  const emergencyUrl = `${origin}/emergency/${activeToken}`;
  const profile = patient.emergencyProfile || {
    id: `emg_${patient.id}`,
    patientId: patient.id,
    emergencyToken: activeToken,
    tokenCreatedAt: new Date().toISOString(),
    tokenExpiresAt: '2027-08-01T08:00:00Z',
    bloodGroup: 'O+',
    criticalAllergies: [],
    chronicConditions: [],
    criticalMedications: [],
    emergencyContacts: [
      {
        name: patient.fullName,
        relation: 'Self',
        phone: patient.phone,
        isPrimary: true,
      },
    ],
    organDonorStatus: false,
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(emergencyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleGenerateNewToken = async () => {
    try {
      setIsGenerating(true);
      setStatusMessage(null);
      const res = await generateEmergencyToken(patient.id, expiryOption);
      setActiveToken(res.rawToken);
      setCurrentTokenId(res.tokenId);
      setTokenExpiresAt(res.expiresAt);
      setIsRevoked(false);
      setStatusMessage('✓ New cryptographically secure QR token generated and activated.');
      if (onTokenUpdated) {
        onTokenUpdated(res.rawToken);
      }
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (e: any) {
      setStatusMessage(`Error: ${e.message || 'Failed to generate token'}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRevoke = async () => {
    if (!window.confirm('Are you sure you want to revoke this Emergency QR? Anyone scanning this physical code will be blocked immediately.')) {
      return;
    }
    try {
      setIsRevoking(true);
      await revokeEmergencyToken(currentTokenId);
      setIsRevoked(true);
      setStatusMessage('⚠️ This Emergency QR token has been revoked. Scans will be rejected.');
      if (onTokenUpdated) {
        onTokenUpdated('');
      }
    } catch (e: any) {
      setStatusMessage(`Error: ${e.message || 'Failed to revoke token'}`);
    } finally {
      setIsRevoking(false);
    }
  };

  return (
    <div
      id="emergency-qr-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="emergency-qr-modal-container"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-6 transition-all transform animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Alert Ribbon */}
        <div className="bg-rose-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg leading-snug">Swasthya Emergency QR Lifeline</h3>
                <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded border ${
                  isRevoked
                    ? 'bg-rose-950 text-rose-300 border-rose-500'
                    : 'bg-emerald-800 text-emerald-100 border-emerald-400/40'
                }`}>
                  {isRevoked ? 'Token Revoked' : 'Active Secure Token'}
                </span>
              </div>
              <p className="text-xs text-rose-100 font-medium">
                Emergency access — limited critical health information only
              </p>
            </div>
          </div>
          <button
            id="emergency-modal-close-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {/* Status Message Notification */}
          {statusMessage && (
            <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              isRevoked
                ? 'bg-rose-100 text-rose-900 border border-rose-300'
                : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
            }`}>
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Privacy & Cryptography Guarantee Banner */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
            <div className="space-y-0.5">
              <span className="font-semibold text-amber-950">ABDM Privacy & Minimal Disclosure Enforced:</span>
              <p className="text-amber-800">
                This QR code encodes <strong>ONLY a secure URL/token pointer</strong>. It contains zero medical records.
                Only a cryptographic SHA-256 hash is retained on the server. When scanned, first responders receive only
                emergency-safe triage markers.
              </p>
            </div>
          </div>

          {/* Dual Column: QR Code & Fast Emergency Snapshot */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            {/* Left: QR Display & Token Security Status */}
            <div className="sm:col-span-5 flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center relative">
              {isRevoked && (
                <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xs rounded-2xl flex flex-col items-center justify-center p-4 z-10 text-white">
                  <Ban className="w-12 h-12 text-rose-500 mb-2" />
                  <span className="font-bold text-sm">QR Token Revoked</span>
                  <p className="text-[11px] text-slate-300 text-center mt-1">
                    Scans will be blocked. Click below to generate a new active QR code.
                  </p>
                </div>
              )}

              <div className="p-3 bg-white rounded-xl shadow-inner border border-slate-200/80 mb-3">
                <QRCodeSVG
                  value={emergencyUrl}
                  size={160}
                  level="H"
                  includeMargin={true}
                  imageSettings={{
                    src: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23e11d48"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
                    x: undefined,
                    y: undefined,
                    height: 28,
                    width: 28,
                    excavate: true,
                  }}
                />
              </div>

              <div className="space-y-1 w-full">
                <div className="flex items-center justify-center gap-1 font-mono text-[11px] font-bold text-slate-700 bg-slate-200/80 px-2 py-0.5 rounded truncate">
                  <KeyRound className="w-3 h-3 text-slate-500 shrink-0" />
                  <span className="truncate">{activeToken.substring(0, 16)}...</span>
                </div>
                <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>Expires: {new Date(tokenExpiresAt).toLocaleDateString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Right: Quick Emergency Snapshot */}
            <div className="sm:col-span-7 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{patient.fullName}</h4>
                  <p className="text-xs text-slate-500">
                    Age: {patient.age} • Gender: {patient.gender} • ABHA: <span className="font-mono">{patient.abhaId}</span>
                  </p>
                </div>
                <div className="bg-rose-50 border border-rose-200 text-rose-700 font-extrabold text-lg px-3 py-1 rounded-xl shadow-xs">
                  {profile.bloodGroup}
                </div>
              </div>

              {/* Critical Allergies */}
              <div>
                <span className="text-[11px] font-semibold text-rose-700 uppercase tracking-wide flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" /> Critical Allergies
                </span>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {profile.criticalAllergies.map((a, i) => (
                    <span
                      key={i}
                      className="bg-rose-100 text-rose-900 border border-rose-200 text-xs px-2 py-0.5 rounded-md font-medium"
                    >
                      {a.allergen} ({a.severity})
                    </span>
                  ))}
                </div>
              </div>

              {/* Chronic Conditions */}
              <div>
                <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-slate-500" /> Chronic Conditions
                </span>
                <p className="text-xs text-slate-800 font-medium mt-0.5">
                  {profile.chronicConditions.map((c) => c.name).join(' • ')}
                </p>
              </div>

              {/* Emergency Contact */}
              <div>
                <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-500" /> Primary Emergency Contact
                </span>
                <p className="text-xs text-slate-800 font-semibold mt-0.5">
                  {profile.emergencyContacts[0]?.name} ({profile.emergencyContacts[0]?.relation}):{' '}
                  <span className="text-blue-700 font-mono">{profile.emergencyContacts[0]?.phone}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Security & Token Lifecycle Controls */}
          <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">Token Expiry:</span>
              <select
                value={expiryOption}
                onChange={(e) => setExpiryOption(Number(e.target.value))}
                className="text-xs bg-white border border-slate-300 rounded-lg px-2 py-1 font-medium text-slate-800"
              >
                <option value={30}>30 Days</option>
                <option value={90}>90 Days</option>
                <option value={180}>6 Months</option>
                <option value={365}>1 Year (Default)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                id="emergency-modal-generate-token-btn"
                onClick={handleGenerateNewToken}
                disabled={isGenerating}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>{isGenerating ? 'Generating...' : 'Generate New Secure Token'}</span>
              </button>

              {!isRevoked && (
                <button
                  id="emergency-modal-revoke-token-btn"
                  onClick={handleRevoke}
                  disabled={isRevoking}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-300 text-xs font-bold rounded-lg transition disabled:opacity-50 cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{isRevoking ? 'Revoking...' : 'Revoke QR'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Action Bar */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                id="emergency-modal-copy-token-btn"
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition border border-slate-300 w-full sm:w-auto cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Link Copied' : 'Copy Emergency Link'}</span>
              </button>

              <button
                id="emergency-modal-print-btn"
                onClick={handlePrint}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition border border-slate-300 w-full sm:w-auto cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Physical Card</span>
              </button>
            </div>

            {/* Test Break-Glass Route Button */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                id="emergency-modal-simulate-break-glass-btn"
                onClick={() => {
                  onClose();
                  onSimulateBreakGlass(activeToken);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-md transition w-full sm:w-auto cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Test QR Scan Route (/emergency/{activeToken.substring(0, 8)}...)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

