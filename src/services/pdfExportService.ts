import jsPDF from 'jspdf';
import { MedicalRecord, UserProfile, HealthSnapshot, Medication, ConnectedDevice } from '../types';

export interface HealthExportOptions {
  includeProfile?: boolean;
  includeRecords?: boolean;
  includeMedications?: boolean;
  includeVitals?: boolean;
  includeWearables?: boolean;
  categoryFilter?: string; // 'all' or specific reportType
  dateRange?: 'all' | '30d' | '90d' | '1y';
  singleRecord?: MedicalRecord | null;
}

export function generateHealthSummaryPDF(data: {
  user: UserProfile;
  records: MedicalRecord[];
  medications: Medication[];
  snapshots: HealthSnapshot[];
  devices: ConnectedDevice[];
  options?: HealthExportOptions;
}): jsPDF {
  const { user, records, medications, snapshots, devices, options = {} } = data;
  const {
    includeProfile = true,
    includeRecords = true,
    includeMedications = true,
    includeVitals = true,
    includeWearables = true,
    categoryFilter = 'all',
    dateRange = 'all',
    singleRecord = null,
  } = options;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  // Helper to add a new page if near bottom
  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 20) {
      doc.addPage();
      y = margin;
      drawPageHeader(false);
    }
  };

  // Header banner on every page
  const drawPageHeader = (isFirstPage: boolean) => {
    // Header background bar
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(margin, y, contentWidth, 18, 'F');

    // Accent line
    doc.setFillColor(16, 185, 129); // emerald-500
    doc.rect(margin, y + 17, contentWidth, 1, 'F');

    // Brand title
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('LIFESPHERE HEALTH VAULT', margin + 6, y + 8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text('CLINICAL SUMMARY & DIAGNOSTIC HEALTH RECORD', margin + 6, y + 14);

    // Generation timestamp on right
    const generatedDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    doc.setFontSize(7);
    doc.text(`CONFIDENTIAL • GENERATED: ${generatedDate}`, pageWidth - margin - 6, y + 8, {
      align: 'right',
    });
    doc.text('SECURE AUDITED EXPORT', pageWidth - margin - 6, y + 14, {
      align: 'right',
    });

    y += 24;
  };

  // Draw initial header
  drawPageHeader(true);

  // 1. Patient Demographics & Profile Summary
  if (includeProfile) {
    checkPageBreak(38);

    doc.setFillColor(248, 250, 252); // slate-50
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.roundedRect(margin, y, contentWidth, 34, 2, 2, 'FD');

    // Section title
    doc.setFillColor(224, 242, 254); // sky-100
    doc.rect(margin, y, contentWidth, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(3, 105, 161); // sky-700
    doc.text('PATIENT DEMOGRAPHICS & CLINICAL IDENTIFIERS', margin + 4, y + 4.5);

    y += 8;

    // Grid of patient data
    const col1 = margin + 4;
    const col2 = margin + 55;
    const col3 = margin + 115;

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139); // slate-500
    doc.text('Patient Full Name:', col1, y + 4);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42); // slate-900
    doc.text(user.fullName || 'N/A', col1, y + 8);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Date of Birth / Gender:', col1, y + 14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`${user.dateOfBirth || 'N/A'} • ${user.gender || 'N/A'}`, col1, y + 18);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Patient ID (UID):', col2, y + 4);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(user.uid || 'N/A', col2, y + 8);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Blood Group:', col2, y + 14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(225, 29, 72); // rose-600
    doc.text(user.bloodGroup || 'N/A', col2, y + 18);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Contact & Email:', col3, y + 4);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(user.email || 'N/A', col3, y + 8);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Emergency Contact:', col3, y + 14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(`${user.emergencyContactName || 'N/A'} (${user.emergencyContactPhone || 'N/A'})`, col3, y + 18);

    y += 28;
  }

  // 2. Latest Biometric & Vitals Summary
  if (includeVitals && snapshots && snapshots.length > 0) {
    checkPageBreak(34);
    const latest = snapshots[0];

    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 26, 2, 2, 'FD');

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text('LATEST BASELINE PHYSIOLOGICAL BIOMETRICS', margin + 4, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Recorded Date: ${latest.date || 'Recent'}`, pageWidth - margin - 4, y + 5, { align: 'right' });

    y += 7;

    // 5 metric cards across width
    const metricW = contentWidth / 5;
    const metrics = [
      { label: 'Resting Heart Rate', val: `${latest.restingHeartRate} bpm`, sub: 'Target: 60-80' },
      { label: 'Blood Pressure', val: `${latest.bloodPressureSystolic}/${latest.bloodPressureDiastolic}`, sub: 'mmHg (Normal)' },
      { label: 'SpO2 Oxygen', val: `${latest.bloodOxygen}%`, sub: 'Target: >95%' },
      { label: 'HRV Balance', val: `${latest.hrv} ms`, sub: 'Autonomic index' },
      { label: 'Sleep & Rest', val: `${latest.sleepHours} hrs`, sub: `Score: ${latest.sleepQualityScore}/100` },
    ];

    metrics.forEach((m, idx) => {
      const bx = margin + idx * metricW;
      doc.setDrawColor(203, 213, 225);
      if (idx > 0) {
        doc.line(bx, y + 2, bx, y + 16);
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(m.label, bx + 3, y + 4);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(m.val, bx + 3, y + 10);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6);
      doc.setTextColor(148, 163, 184);
      doc.text(m.sub, bx + 3, y + 14);
    });

    y += 22;
  }

  // 3. Active Prescriptions & Medications
  if (includeMedications && medications && medications.length > 0) {
    checkPageBreak(30);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text('CURRENT MEDICATIONS & REGIMEN', margin, y + 4);
    y += 6;

    // Table Header
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(71, 85, 105);

    doc.text('Medication Name', margin + 3, y + 4);
    doc.text('Dosage & Frequency', margin + 50, y + 4);
    doc.text('Category', margin + 100, y + 4);
    doc.text('Prescriber', margin + 130, y + 4);
    doc.text('Adherence Rate', margin + 160, y + 4);

    y += 6;

    medications.forEach((med) => {
      checkPageBreak(8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);
      doc.text(med.name, margin + 3, y + 4.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(51, 65, 85);
      doc.text(`${med.dosage} • ${med.frequency}`, margin + 50, y + 4.5);
      doc.text(med.category, margin + 100, y + 4.5);
      doc.text(med.prescribedBy || 'Physician', margin + 130, y + 4.5);

      // Adherence badge
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(med.adherenceRate >= 80 ? 16 : 225, med.adherenceRate >= 80 ? 185 : 29, med.adherenceRate >= 80 ? 129 : 72);
      doc.text(`${med.adherenceRate}% Active`, margin + 160, y + 4.5);

      // Line
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, y + 6.5, margin + contentWidth, y + 6.5);
      y += 7;
    });

    y += 4;
  }

  // 4. Medical Records & Diagnostic Reports
  if (includeRecords) {
    let recordsToExport = records;

    if (singleRecord) {
      recordsToExport = [singleRecord];
    } else {
      if (categoryFilter !== 'all') {
        recordsToExport = recordsToExport.filter((r) => r.reportType === categoryFilter);
      }
      if (dateRange === '30d') {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 30);
        recordsToExport = recordsToExport.filter((r) => new Date(r.reportDate) >= cutoff);
      } else if (dateRange === '90d') {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 90);
        recordsToExport = recordsToExport.filter((r) => new Date(r.reportDate) >= cutoff);
      } else if (dateRange === '1y') {
        const cutoff = new Date();
        cutoff.setFullYear(cutoff.getFullYear() - 1);
        recordsToExport = recordsToExport.filter((r) => new Date(r.reportDate) >= cutoff);
      }
    }

    checkPageBreak(18);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(
      singleRecord
        ? `CLINICAL DIAGNOSTIC RECORD: ${singleRecord.reportName.toUpperCase()}`
        : `DIAGNOSTIC LAB & CLINICAL EXAMINATION RECORDS (${recordsToExport.length})`,
      margin,
      y + 4
    );
    y += 8;

    if (recordsToExport.length === 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text('No archived records found matching the applied filter criteria.', margin + 4, y + 4);
      y += 10;
    } else {
      recordsToExport.forEach((rec, idx) => {
        // Estimate height required for record card: title (7) + metadata (6) + summary text + doctor notes
        const summaryLines = doc.splitTextToSize(rec.extractedSummary || 'Standard clinical limits registered.', contentWidth - 10);
        const doctorLines = rec.doctorNotes ? doc.splitTextToSize(`Physician Clinical Note: ${rec.doctorNotes}`, contentWidth - 10) : [];
        const cardHeight = 18 + summaryLines.length * 3.5 + (doctorLines.length ? doctorLines.length * 3.5 + 4 : 0);

        checkPageBreak(cardHeight + 4);

        // Record background box
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(margin, y, contentWidth, cardHeight, 1.5, 1.5, 'FD');

        // Header strip of record
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, y, contentWidth, 7, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
        doc.text(`${idx + 1}. ${rec.reportName}`, margin + 4, y + 5);

        // Type badge & date
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(71, 85, 105);
        doc.text(
          `${rec.reportType} • Test Date: ${rec.reportDate} • Format: ${rec.fileType.toUpperCase()}`,
          pageWidth - margin - 4,
          y + 5,
          { align: 'right' }
        );

        let innerY = y + 11;

        // Metadata line
        doc.setFontSize(6.5);
        doc.setTextColor(148, 163, 184);
        doc.text(
          `Record ID: ${rec.id} • Uploader: ${rec.uploadedBy} (${rec.uploaderRole}) • Version: v${rec.version}.0`,
          margin + 4,
          innerY
        );
        innerY += 4.5;

        // Biomarker OCR Extract title
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(16, 185, 129); // emerald
        doc.text('EXTRACTED BIOMARKER & LABORATORY FINDINGS:', margin + 4, innerY);
        innerY += 4;

        // Text summary
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(30, 41, 59);
        doc.text(summaryLines, margin + 4, innerY);
        innerY += summaryLines.length * 3.5 + 2;

        // Doctor notes if present
        if (doctorLines.length > 0) {
          doc.setFillColor(236, 253, 245);
          doc.setDrawColor(167, 243, 208);
          doc.rect(margin + 3, innerY - 1, contentWidth - 6, doctorLines.length * 3.5 + 3, 'FD');

          doc.setFont('helvetica', 'bold');
          doc.setFontSize(6.8);
          doc.setTextColor(6, 95, 70);
          doc.text(doctorLines, margin + 5, innerY + 2.5);
          innerY += doctorLines.length * 3.5 + 4;
        }

        y += cardHeight + 4;
      });
    }
  }

  // 5. Connected Wearable Telemetry Devices summary
  if (includeWearables && devices && devices.length > 0) {
    checkPageBreak(24);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text('AUTHORIZED CONNECTED WEARABLE SENSORS', margin, y + 4);
    y += 7;

    const devW = contentWidth / Math.min(devices.length, 4);
    devices.slice(0, 4).forEach((dev, i) => {
      const dx = margin + i * devW;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(dx, y, devW - 2, 14, 1, 1, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(15, 23, 42);
      doc.text(dev.name, dx + 2.5, y + 4);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6);
      doc.setTextColor(100, 116, 139);
      doc.text(`${dev.category.toUpperCase()} • ${dev.status.toUpperCase()}`, dx + 2.5, y + 8);
      doc.text(`Battery: ${dev.batteryLevel}% • BLE LE`, dx + 2.5, y + 11.5);
    });

    y += 18;
  }

  // 6. Clinical Disclaimer & Audit Notice
  checkPageBreak(22);
  doc.setFillColor(254, 243, 199); // amber-100
  doc.setDrawColor(251, 191, 36); // amber-400
  doc.roundedRect(margin, y, contentWidth, 16, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(180, 83, 9); // amber-700
  doc.text('IMPORTANT CLINICAL & LEGAL DISCLAIMER:', margin + 4, y + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(146, 64, 14); // amber-800
  const disclaimer =
    'This generated health record export is compiled from patient-uploaded diagnostic files, optical character recognition (OCR) extracts, and continuous physiological sensor readings. It is intended for authorized informational reference and clinical review only. It does not constitute an unverified medical diagnosis. For official decisions, consult licensed medical practitioners.';
  const disclaimerLines = doc.splitTextToSize(disclaimer, contentWidth - 8);
  doc.text(disclaimerLines, margin + 4, y + 8.5);

  y += 20;

  // Add page numbers and footers across all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `LifeSphere Health Intelligence • Document Security ID: ${user.uid.slice(0, 8)}-${Date.now().toString(36).toUpperCase()}`,
      margin,
      pageHeight - 6
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 6, { align: 'right' });
  }

  return doc;
}
