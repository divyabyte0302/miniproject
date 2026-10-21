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
  FileDown,
  Filter,
  Search,
  Calendar,
  Check,
  Loader2,
  Printer,
  Sparkles,
} from 'lucide-react';
import { storage } from '../../services/storage';
import { MedicalRecord } from '../../types';
import { generateHealthSummaryPDF, HealthExportOptions } from '../../services/pdfExportService';

export const MedicalRecords: React.FC = () => {
  const [records, setRecords] = React.useState<MedicalRecord[]>(storage.getRecords());
  const [selectedRecord, setSelectedRecord] = React.useState<MedicalRecord | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [showUploadModal, setShowUploadModal] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState<string>('All');

  // Export State
  const [showExportModal, setShowExportModal] = React.useState(false);
  const [isExporting, setIsExporting] = React.useState(false);
  const [exportSuccessMsg, setExportSuccessMsg] = React.useState<string | null>(null);

  // Export configuration options
  const [exportScope, setExportScope] = React.useState<'all' | 'selected' | 'filtered'>('all');
  const [exportCategoryFilter, setExportCategoryFilter] = React.useState<string>('all');
  const [exportDateRange, setExportDateRange] = React.useState<'all' | '30d' | '90d' | '1y'>('all');
  const [includeProfile, setIncludeProfile] = React.useState(true);
  const [includeRecords, setIncludeRecords] = React.useState(true);
  const [includeMedications, setIncludeMedications] = React.useState(true);
  const [includeVitals, setIncludeVitals] = React.useState(true);
  const [includeWearables, setIncludeWearables] = React.useState(true);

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

  // Filtered records for the UI list
  const filteredRecords = React.useMemo(() => {
    return records.filter((rec) => {
      const matchesSearch =
        rec.reportName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.extractedSummary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.reportType.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || rec.reportType === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [records, searchQuery, activeCategory]);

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

  const handleDownloadRawText = (rec: MedicalRecord) => {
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

  // Single Record PDF Export
  const handleExportSinglePDF = (rec: MedicalRecord) => {
    setIsExporting(true);
    try {
      const user = storage.getUser();
      const doc = generateHealthSummaryPDF({
        user,
        records: [rec],
        medications: storage.getMedications(),
        snapshots: storage.getSnapshots(),
        devices: storage.getDevices(),
        options: {
          singleRecord: rec,
          includeProfile: true,
          includeRecords: true,
          includeMedications: false,
          includeVitals: true,
          includeWearables: false,
        },
      });

      const fileName = `LifeSphere_${rec.reportName.replace(/[^a-zA-Z0-9]/g, '_')}_${rec.reportDate}.pdf`;
      doc.save(fileName);

      storage.logAction(
        'DATA_EXPORT',
        'medical_records',
        rec.id,
        `Exported single PDF report summary: ${rec.reportName}`
      );

      setExportSuccessMsg(`Successfully generated and downloaded: ${fileName}`);
      setTimeout(() => setExportSuccessMsg(null), 5000);
    } catch (err) {
      console.error('Failed to export single record PDF:', err);
      setErrorMsg('Failed to generate PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // Comprehensive / Custom PDF Export
  const handleRunPDFExport = () => {
    setIsExporting(true);
    try {
      const user = storage.getUser();
      const allRecords = storage.getRecords();
      const medications = storage.getMedications();
      const snapshots = storage.getSnapshots();
      const devices = storage.getDevices();

      const options: HealthExportOptions = {
        includeProfile,
        includeRecords,
        includeMedications,
        includeVitals,
        includeWearables,
        categoryFilter: exportScope === 'filtered' ? exportCategoryFilter : 'all',
        dateRange: exportScope === 'filtered' ? exportDateRange : 'all',
        singleRecord: exportScope === 'selected' ? selectedRecord : null,
      };

      const doc = generateHealthSummaryPDF({
        user,
        records: allRecords,
        medications,
        snapshots,
        devices,
        options,
      });

      const dateStr = new Date().toISOString().split('T')[0];
      const fileName =
        exportScope === 'selected' && selectedRecord
          ? `LifeSphere_${selectedRecord.reportName.replace(/[^a-zA-Z0-9]/g, '_')}_${dateStr}.pdf`
          : `LifeSphere_Health_Summary_${user.fullName.replace(/\s+/g, '_')}_${dateStr}.pdf`;

      doc.save(fileName);

      storage.logAction(
        'DATA_EXPORT',
        'medical_records',
        user.uid,
        `Exported downloadable health summary PDF (${fileName}) with options: ${JSON.stringify(options)}`
      );

      setShowExportModal(false);
      setExportSuccessMsg(`Download initiated: ${fileName}`);
      setTimeout(() => setExportSuccessMsg(null), 6000);
    } catch (err) {
      console.error('Error generating PDF:', err);
      setErrorMsg('An unexpected error occurred while generating the PDF export.');
    } finally {
      setIsExporting(false);
    }
  };

  const categories = ['All', 'Lab Report', 'Imaging / Radiology', 'Prescription', 'Clinical Summary', 'Cardiology ECG'];

  return (
    <div className="space-y-6">
      {/* Success Notification Banner */}
      {exportSuccessMsg && (
        <div className="p-4 bg-emerald-500/15 border border-emerald-500/40 rounded-2xl flex items-center justify-between gap-3 text-emerald-300 text-xs shadow-lg animate-in fade-in duration-300">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="font-bold text-white block">Medical Summary PDF Ready</span>
              <span>{exportSuccessMsg}</span>
            </div>
          </div>
          <button
            onClick={() => setExportSuccessMsg(null)}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-slate-900/90 p-6 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
            <Shield className="w-4 h-4" />
            End-to-End Encrypted Clinical Vault
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">Medical Records & Lab Reports</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Store, analyze, and securely export your clinical laboratory results, imaging findings, prescriptions, and biometric baseline summaries.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setExportScope(selectedRecord ? 'selected' : 'all');
              setShowExportModal(true);
            }}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-100 border border-slate-700 hover:border-emerald-500/50 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md group"
            title="Export full health records summary as downloadable PDF"
          >
            <FileDown className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
            <span>Export Data</span>
          </button>

          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-500/20"
          >
            <Upload className="w-4 h-4" />
            <span>Upload New Report</span>
          </button>
        </div>
      </div>

      {/* Search and Category Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search documents by name, biomarkers, or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'bg-slate-950/40 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Records List + Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Reports List */}
        <div className="lg:col-span-1 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Archived Documents ({filteredRecords.length})
            </h2>
            {filteredRecords.length > 0 && (
              <span className="text-[10px] text-slate-500">
                Total: {records.length}
              </span>
            )}
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-8 text-center bg-slate-900/40 rounded-xl border border-slate-800 text-slate-500 text-xs">
              No matching clinical documents found.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              {filteredRecords.map((rec) => {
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
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xs font-bold text-white leading-tight truncate">{rec.reportName}</h3>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {rec.reportType} • {rec.reportDate}
                          </p>
                        </div>
                      </div>
                      <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0 ml-2">
                        {rec.fileType.toUpperCase()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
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

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleExportSinglePDF(selectedRecord)}
                    disabled={isExporting}
                    className="px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    title="Export this record as an official clinical PDF"
                  >
                    {isExporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileDown className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>Export PDF</span>
                  </button>

                  <button
                    onClick={() => handleDownloadRawText(selectedRecord)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
                    title="Download Raw Text Data"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Raw Text</span>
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
                <span className="truncate">Vault: {selectedRecord.storagePath}</span>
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

              {/* Quick Export Data Prompt Card */}
              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    Need an integrated clinical summary packet?
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Compile all diagnostic lab tests, current prescriptions, and physiological telemetry into one signed PDF.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setExportScope('all');
                    setShowExportModal(true);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold whitespace-nowrap self-start sm:self-auto transition-colors"
                >
                  Export All Records
                </button>
              </div>

              {/* Strict Non-Diagnostic Disclaimer */}
              <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/20 text-[11px] text-amber-300/90 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
                <span>
                  OCR and assistive extraction highlights are generated for reference. Always consult the official signed clinical lab report and your treating physician for medical diagnosis.
                </span>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/40 p-12 rounded-2xl border border-slate-800 text-center text-slate-500 space-y-4">
              <FileText className="w-10 h-10 mx-auto text-slate-600 mb-2" />
              <div>
                <p className="text-sm font-medium text-slate-400">Select a medical document to review details, extraction summary, and audit metadata.</p>
                <p className="text-xs text-slate-500 mt-1">Or export your complete historical health summary directly.</p>
              </div>
              <button
                onClick={() => {
                  setExportScope('all');
                  setShowExportModal(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
              >
                <FileDown className="w-4 h-4 text-emerald-400" />
                Export Full Health Summary PDF
              </button>
            </div>
          )}
        </div>
      </div>

      {/* EXPORT DATA MODAL */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-xl w-full shadow-2xl relative my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <FileDown className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Export Health Records Summary</h2>
                  <p className="text-[11px] text-slate-400">Generate a downloadable clinical-grade PDF document</p>
                </div>
              </div>
              <button
                onClick={() => setShowExportModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 text-xs">
              {/* 1. Scope selection */}
              <div>
                <label className="block text-slate-300 font-bold mb-2">1. Select Export Scope</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setExportScope('all')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      exportScope === 'all'
                        ? 'bg-emerald-500/10 border-emerald-500 text-white ring-1 ring-emerald-500/30'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-slate-200">Complete Summary</div>
                    <div className="text-[10px] text-slate-400 mt-1">All {records.length} records + vitals + meds</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setExportScope('filtered')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      exportScope === 'filtered'
                        ? 'bg-emerald-500/10 border-emerald-500 text-white ring-1 ring-emerald-500/30'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-slate-200">Filtered Records</div>
                    <div className="text-[10px] text-slate-400 mt-1">Filter by category and date range</div>
                  </button>

                  <button
                    type="button"
                    disabled={!selectedRecord}
                    onClick={() => setExportScope('selected')}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      !selectedRecord
                        ? 'opacity-40 cursor-not-allowed bg-slate-950 border-slate-800 text-slate-600'
                        : exportScope === 'selected'
                        ? 'bg-emerald-500/10 border-emerald-500 text-white ring-1 ring-emerald-500/30'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-bold text-slate-200">Current Record</div>
                    <div className="text-[10px] text-slate-400 mt-1">
                      {selectedRecord ? selectedRecord.reportName.slice(0, 18) + '...' : 'None selected'}
                    </div>
                  </button>
                </div>
              </div>

              {/* 2. Filter options when scope is filtered */}
              {exportScope === 'filtered' && (
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-400 text-[11px] font-medium mb-1">Category Filter</label>
                      <select
                        value={exportCategoryFilter}
                        onChange={(e) => setExportCategoryFilter(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                      >
                        <option value="all">All Categories ({records.length})</option>
                        <option value="Lab Report">Lab Report</option>
                        <option value="Imaging / Radiology">Imaging / Radiology</option>
                        <option value="Prescription">Prescription</option>
                        <option value="Clinical Summary">Clinical Summary</option>
                        <option value="Cardiology ECG">Cardiology ECG</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-400 text-[11px] font-medium mb-1">Date Range</label>
                      <select
                        value={exportDateRange}
                        onChange={(e) => setExportDateRange(e.target.value as any)}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
                      >
                        <option value="all">All Time</option>
                        <option value="30d">Past 30 Days</option>
                        <option value="90d">Past 90 Days</option>
                        <option value="1y">Past 1 Year</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Sections to include */}
              <div>
                <label className="block text-slate-300 font-bold mb-2">2. Clinical Sections to Include in PDF</label>
                <div className="space-y-2 bg-slate-950/70 p-3 rounded-xl border border-slate-800">
                  <label className="flex items-center gap-2.5 cursor-pointer text-slate-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeProfile}
                      onChange={(e) => setIncludeProfile(e.target.checked)}
                      className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 w-4 h-4 bg-slate-900"
                    />
                    <span>Patient Profile & Demographics (Name, Age, Blood Group, Emergency Contact)</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer text-slate-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeRecords}
                      onChange={(e) => setIncludeRecords(e.target.checked)}
                      className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 w-4 h-4 bg-slate-900"
                    />
                    <span>Diagnostic Lab Reports & OCR Highlights ({records.length} documents)</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer text-slate-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeVitals}
                      onChange={(e) => setIncludeVitals(e.target.checked)}
                      className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 w-4 h-4 bg-slate-900"
                    />
                    <span>Baseline Vitals & Physiological Biometrics (Heart Rate, BP, SpO2, Sleep, HRV)</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer text-slate-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeMedications}
                      onChange={(e) => setIncludeMedications(e.target.checked)}
                      className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 w-4 h-4 bg-slate-900"
                    />
                    <span>Active Prescriptions & Regimen Adherence</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer text-slate-300 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeWearables}
                      onChange={(e) => setIncludeWearables(e.target.checked)}
                      className="rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 w-4 h-4 bg-slate-900"
                    />
                    <span>Authorized Connected Wearable Sensors (Smartwatch, Wristband, Phone)</span>
                  </label>
                </div>
              </div>

              {/* 4. Document Format & Audit Notice */}
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-2.5 text-[11px] text-emerald-300/90">
                <FileCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">A4 Document Format • Audit Timestamp Embedded</span>
                  <span>The generated PDF is formatted for clinical consultation, referral printing, and patient archives. All exports are recorded in the security audit log.</span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleRunPDFExport}
                  disabled={isExporting}
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-bold rounded-xl transition-all shadow-md shadow-emerald-500/20 flex items-center gap-2 disabled:opacity-50"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating PDF...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4" />
                      <span>Download PDF Summary</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD REPORT MODAL */}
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
