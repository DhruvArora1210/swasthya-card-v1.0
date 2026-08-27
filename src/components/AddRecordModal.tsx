import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  FileText,
  Building2,
  User,
  Calendar,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Loader2,
  File,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { MedicalRecord, RecordCategory } from '../types';
import { AuthService } from '../services/authService';

interface AddRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRecordAdded: (record: MedicalRecord) => void;
  patientId: string;
}

export const AddRecordModal: React.FC<AddRecordModalProps> = ({
  isOpen,
  onClose,
  onRecordAdded,
  patientId,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RecordCategory>('lab-report');
  const [hospitalName, setHospitalName] = useState('AIIMS New Delhi');
  const [doctorName, setDoctorName] = useState('Dr. Anita Desai');
  const [doctorRegistration, setDoctorRegistration] = useState('DMC-44821');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [clinicalText, setClinicalText] = useState('');
  const [confidentialityLevel, setConfidentialityLevel] = useState<'General' | 'Sensitive-Restricted'>('General');
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileDragActive, setFileDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setFileDragActive(true);
    } else if (e.type === 'dragleave') {
      setFileDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFileDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Only PDF, JPG, PNG, and WebP medical files are supported.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 10 MB maximum limit.');
      return;
    }
    setErrorMessage(null);
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage('Please provide a medical report title.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      let createdRecord: MedicalRecord;

      if (selectedFile) {
        // Upload with file attachment using FormData
        const formData = new FormData();
        formData.append('document', selectedFile);
        formData.append('title', title);
        formData.append('category', category);
        formData.append('recordType', category);
        formData.append('hospitalName', hospitalName);
        formData.append('doctorName', doctorName);
        formData.append('doctorRegistration', doctorRegistration);
        formData.append('date', date);
        formData.append('recordDate', date);
        formData.append('rawClinicalText', clinicalText || `Medical report file: ${selectedFile.name}`);
        formData.append('description', clinicalText);
        formData.append('confidentialityLevel', confidentialityLevel);

        createdRecord = await AuthService.uploadMedicalRecord(formData);
      } else {
        // Add JSON record without file attachment
        createdRecord = await AuthService.addMedicalRecord({
          patientId,
          title,
          category,
          recordType: category,
          hospitalName,
          hospitalId: 'IN-DL-AIIMS-001',
          doctorName,
          doctorRegistration,
          date,
          recordDate: date,
          rawClinicalText: clinicalText || `Diagnostic note: ${title}`,
          description: clinicalText,
          confidentialityLevel,
          isVerified: true,
        });
      }

      setSuccessMessage('Medical record securely saved and indexed in your ABDM health vault.');
      setTimeout(() => {
        onRecordAdded(createdRecord);
        onClose();
      }, 1000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save medical record. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="add-medical-record-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="add-medical-record-modal-container"
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-6 transition-all animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">Add Digital Medical Record</h3>
              <p className="text-xs text-slate-400">Upload lab reports, prescriptions, or clinical notes</p>
            </div>
          </div>
          <button
            id="close-add-record-modal-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2.5 text-emerald-800 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Record Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">
                Record Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="record-title-input"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Comprehensive Metabolic Panel (CMP)"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 block">Category</label>
              <select
                id="record-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as RecordCategory)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 font-medium"
              >
                <option value="lab-report">Laboratory Diagnostic Test</option>
                <option value="prescription">Doctor Prescription</option>
                <option value="consultation-note">Clinical Consultation Note</option>
                <option value="imaging-radiology">Radiology / Imaging / X-Ray</option>
                <option value="discharge-summary">Hospital Discharge Summary</option>
                <option value="vaccination">Immunization / Vaccination</option>
              </select>
            </div>
          </div>

          {/* Hospital & Doctor Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Hospital / Provider Name</span>
              </label>
              <input
                id="record-hospital-input"
                type="text"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                placeholder="e.g. AIIMS New Delhi"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Doctor / Clinician</span>
              </label>
              <input
                id="record-doctor-input"
                type="text"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="e.g. Dr. Anita Desai"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 font-medium"
              />
            </div>
          </div>

          {/* Date & Doctor Registration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Date of Examination</span>
              </label>
              <input
                id="record-date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-slate-700 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>Confidentiality Level</span>
              </label>
              <select
                id="record-confidentiality-select"
                value={confidentialityLevel}
                onChange={(e) => setConfidentialityLevel(e.target.value as any)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 font-medium"
              >
                <option value="General">General (Visible to authorized doctors)</option>
                <option value="Sensitive-Restricted">Sensitive-Restricted (Requires explicit consent)</option>
              </select>
            </div>
          </div>

          {/* File Upload Zone */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-slate-400" />
                <span>Attach Medical Document (PDF / Image)</span>
              </span>
              <span className="text-[11px] text-slate-400 font-normal">Optional • Max 10MB</span>
            </label>

            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center space-y-2 ${
                fileDragActive
                  ? 'border-blue-500 bg-blue-50/50'
                  : selectedFile
                  ? 'border-emerald-400 bg-emerald-50/40'
                  : 'border-slate-300 hover:border-slate-400 bg-slate-50/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={handleFileChange}
                className="hidden"
              />

              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <File className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-900 text-xs">{selectedFile.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'Document'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                    }}
                    className="p-1 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-700 ml-2"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-2">
                    <Upload className="w-5 h-5" />
                  </div>
                  <p className="font-bold text-slate-800 text-xs">
                    Click to browse or drag and drop your clinical file here
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Supports laboratory test PDF reports, scan photographs, or prescriptions
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Clinical Text / Lab Values */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span>Clinical Text / Lab Values (for AI extraction & analysis)</span>
              </span>
              <span className="text-[11px] text-blue-600 font-semibold">Gemini 3.7 Auto-Structured</span>
            </label>
            <textarea
              id="record-clinical-text-input"
              rows={3}
              value={clinicalText}
              onChange={(e) => setClinicalText(e.target.value)}
              placeholder="e.g. Fasting blood sugar: 142 mg/dL. HbA1c: 7.9%. Blood pressure: 130/84 mmHg. Recommended: Metformin 500mg BD."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 text-slate-900 font-mono text-xs leading-relaxed"
            />
          </div>

          {/* Notice */}
          <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex items-start gap-2.5 text-[11px] text-blue-950">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              All medical records are stored in your private sovereign vault and protected by SHA-256 cryptographic digests. Every clinician access request is logged in your immutable audit ledger.
            </span>
          </div>

          {/* Form Actions */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="submit-add-record-btn"
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Encrypting & Storing...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save to Health Vault</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
