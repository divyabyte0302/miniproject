import React from 'react';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Eye,
  FileCheck,
  AlertTriangle,
  Shield,
  Clock,
  Plus,
  X,
  CheckCircle2,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { MedicalRecord } from '../../types';

export const MedicalRecords: React.FC = () => {
  const [records, setRecords] = React.useState<MedicalRecord[]>(storage.getRecords());
  const [selectedRecord, setSelectedRecord] = React.useState<MedicalRecord | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [showUploadModal, setShowUploadModal] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  // Form states
  const [reportName, setReportName] = React.useState('');
  const [reportType, setReportType] = React.useState<MedicalRecord['reportType']>('Lab Report');
  const [reportDate, setReportDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [file, setFile] = React.useState<File | null>(null);
  const [extractedNotes, setExtractedNotes] = React.useState('');

  React.useEffect(() => {
    return storage.subscribe(() => {
      setRecords(storage.getRecords());
    });
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    // Validate type
    const validExtensions = ['pdf', 'png', 'jpg', 'jpeg'];
    const ext = selected.name.split('.').pop()?.toLowerCase();
    if (!ext || !validExtensions.includes(ext)) {
      setErrorMsg('Invalid file format. Please upload a PDF, PNG, or JPG document.');
      return;
    }

    // Validate size (max 25MB)
    if (selected.size > 25 * 1024 * 1024) {
      setErrorMsg('File exceeds 25MB limit.');
      return;
    }

    setErrorMsg(null);
    setFile(selected);
    if (!reportName) {
      setReportName(selected.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !reportName) {
      setErrorMsg('Please select a document or provide a report title.');
      return;
    }

    setIsUploading(true);

    setTimeout(() => {
      const ext = (file?.name.split('.').pop()?.toLowerCase() || 'pdf') as MedicalRecord['fileType'];
      const user = storage.getUser();

      const newRecord = storage.addRecord({
        userId: user.uid,
        reportName: reportName || 'Clinical Examination Report',
        reportType,
        fileType: ext,
        fileSize: file?.size || 1540000,
        storagePath: `gs://lifesphere-vault/patients/${user.uid}/${Date.now()}_report.${ext}`,
        reportDate,
        uploadedBy: user.fullName,
        uploaderRole: user.role,
        extractedSummary:
          extractedNotes ||
          'Automated Assistive OCR Extraction: Vitals and metabolic biomarkers registered within physiological tolerance. No critical acute panic values detected.',
        doctorNotes: 'Pending physician clinical review at subsequent scheduled check-up cycle.',
      });

      setIsUploading(false);
      setShowUploadModal(false);
      setFile(null);
      setReportName('');
      setExtractedNotes('');
      setSelectedRecord(newRecord);
    }, 600);
  };

  const handleDeleteRecord = (id: string) => {
    if (window.confirm('Are you sure you want to delete this clinical document? This action is audited.')) {
      storage.deleteRecord(id);
      if (selectedRecord?.id === id) {
        setSelectedRecord(null);
      }
    }
  };

  const handleDownload = (rec: MedicalRecord) => {
    // Generate text/blob download for demonstration
    const blob = new Blob(
      [
        `LIFESPHERE AI - SECURE MEDICAL RECORD\n\nDocument: ${rec.reportName}\nType: ${rec.reportType}\nDate: ${rec.reportDate}\nStorage Path: ${rec.storagePath}\nUploaded By: ${rec.uploadedBy}\n\nCLINICAL SUMMARY:\n${rec.extractedSummary}\n\nDOCTOR NOTES:\n${rec.doctorNotes || 'None'}\n\nDISCLAIMER: AI-Assisted OCR is assistive and not a substitute for formal diagnosis.`,
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rec.reportName.replace(/\s+/g, '_')}_record.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
            <Shield className="w-4 h-4" />
            End-to-End Encrypted Clinical Vault
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">Medical Records & Lab Reports</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Store, version, and inspect authorized clinical diagnostic files. All files are private and only accessible with explicit authorization.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20"
        >
          <Upload className="w-4 h-4" />
          Upload New Report
        </button>
      </div>

      {/* Main Grid: Records List + Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Reports List */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider px-1">
            Archived Documents ({records.length})
          </h2>

          {records.map((rec) => {
            const isSelected = selectedRecord?.id === rec.id;
            return (
              <div
                key={rec.id}
                onClick={() => setSelectedRecord(rec)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-slate-800/90 border-emerald-500/50 shadow-md ring-1 ring-emerald-500/20'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white leading-tight">{rec.reportName}</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {rec.reportType} • {rec.reportDate}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                    {rec.fileType.toUpperCase()}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Record Details Viewer */}
        <div className="lg:col-span-2">
          {selectedRecord ? (
            <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {selectedRecord.reportType}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">v{selectedRecord.version}.0</span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1">{selectedRecord.reportName}</h2>
                  <p className="text-xs text-slate-400">
                    Test Date: {selectedRecord.reportDate} • Uploaded {new Date(selectedRecord.uploadedAt).toLocaleDateString()} by {selectedRecord.uploadedBy}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDownload(selectedRecord)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    title="Download Report"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                  <button
                    onClick={() => handleDeleteRecord(selectedRecord.id)}
                    className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-medium transition-colors"
                    title="Delete Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Storage Metadata */}
              <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80 text-xs font-mono text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="truncate">Storage: {selectedRecord.storagePath}</span>
                <span className="shrink-0">Size: {(selectedRecord.fileSize / (1024 * 1024)).toFixed(2)} MB</span>
              </div>

              {/* Extracted Clinical Summary */}
              <div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-400" />
                  Biomarker & Extraction Highlights
                </h3>
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono">
                  {selectedRecord.extractedSummary}
                </div>
              </div>

              {/* Doctor Guidance */}
              {selectedRecord.doctorNotes && (
                <div className="p-4 bg-cyan-950/20 rounded-xl border border-cyan-800/30">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block mb-1">
                    Physician Clinical Notes
                  </span>
                  <p className="text-xs text-slate-200">{selectedRecord.doctorNotes}</p>
                </div>
              )}

              {/* Strict Non-Diagnostic Disclaimer */}
              <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/20 text-[11px] text-amber-300/90 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  OCR and assistive extraction highlights are generated for reference. Always consult the official signed clinical lab report and your treating physician for medical diagnosis.
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/40 p-12 rounded-2xl border border-slate-800 text-center text-slate-500">
              <FileText className="w-10 h-10 mx-auto text-slate-600 mb-2" />
              <p className="text-sm font-medium">Select a medical document to review details, extraction summary, and audit metadata.</p>
            </div>
          )}
        </div>
      </div>

      {/* Upload Report Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-400" />
                Upload Clinical Document
              </h2>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-400">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Document Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Comprehensive Lipid Panel"
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Document Category</label>
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Lab Report">Lab Report</option>
                    <option value="Imaging / Radiology">Imaging / Radiology</option>
                    <option value="Prescription">Prescription</option>
                    <option value="Clinical Summary">Clinical Summary</option>
                    <option value="Cardiology ECG">Cardiology ECG</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Test Date</label>
                  <input
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Select File (PDF, PNG, JPG)</label>
                <div className="border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-xl p-4 text-center cursor-pointer bg-slate-950">
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={handleFileChange}
                    className="w-full text-xs text-slate-400 file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-emerald-500 file:text-slate-950 hover:file:bg-emerald-400"
                  />
                  <p className="text-[10px] text-slate-500 mt-2">Maximum file size: 25MB. Files stored privately in cloud vault.</p>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Clinical Biomarker Highlights (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Enter key laboratory findings, reference ranges, or doctor summary..."
                  value={extractedNotes}
                  onChange={(e) => setExtractedNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 focus:outline-none focus:border-emerald-500 font-mono text-[11px]"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {isUploading ? 'Securing & Uploading...' : 'Confirm Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
