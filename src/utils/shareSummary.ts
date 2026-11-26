import { CombinedReportData, ReportAnalysis } from '../types/report';
import { MedicineAnalysis } from '../types/medicine';
import { SupportedLanguage, translations } from './translations';
import { medicineTranslations } from './medicineTranslations';
import { computeFindingGauge } from './referenceRanges';

export interface CaregiverShareOptions {
  language: SupportedLanguage;
  includePatientIdentity: boolean;
}

function getStatusLine(
  report: ReportAnalysis,
  language: SupportedLanguage
): string {
  const t = translations[language];
  const label =
    report.overall_severity === 'green'
      ? t.statusGreen
      : report.overall_severity === 'yellow'
      ? t.statusYellow
      : t.statusRed;

  const reason =
    report.translations?.[language]?.severity_reason || report.severity_reason;
  return `${label}${reason ? ` - ${reason}` : ''}`;
}

function getUrgencyLine(
  urgency: ReportAnalysis['urgency'],
  language: SupportedLanguage
): string {
  const t = translations[language];
  if (urgency === 'today') return t.urgencyToday;
  if (urgency === 'soon') return t.urgencySoon;
  return t.urgencyRoutine;
}

function getCaregiverHeadings(language: SupportedLanguage) {
  if (language === 'hi') {
    return {
      header: 'रिपोर्ट समझो - परिवार / देखभाल सारांश',
      dateLabel: 'रिपोर्ट तारीख',
      patientLabel: 'नाम / उम्र',
      statusLabel: 'मुख्य स्थिति',
      urgencyLabel: 'कब दिखाएं',
      scansCombined: 'मिलाई गई रिपोर्ट',
      keyFindingsLabel: 'ध्यान देने वाली जांच',
      allNormalLine: 'सभी जांचे गए मान सामान्य सीमा में दिख रहे हैं।',
      moreCount: (n: number) => `और ${n} अन्य जांच भी प्रभावित हैं (पूरे विवरण के लिए PDF देखें)।`,
      stepsLabel: 'सुरक्षित अगले कदम',
      questionsLabel: 'डॉक्टर से पूछने के सवाल',
      safetyFooter: 'यह आपकी रिपोर्ट समझने में मदद के लिए है। यह कोई बीमारी तय नहीं करता।',
      medHeader: 'रिपोर्ट समझो - दवा की जानकारी',
      medNameLabel: 'दवा',
      medSaltLabel: 'साल्ट / घटक',
      medPurposeLabel: 'किस काम आती है',
      medHowTakeLabel: 'कैसे लें (पैक के अनुसार)',
      medCautionLabel: 'डॉक्टर को कब दिखाएं',
      medExpiredWarn: 'चेतावनी: पैक की तारीख समाप्त (Expired) दिख रही है। उपयोग न करें।',
    };
  }
  if (language === 'or') {
    return {
      header: 'ରିପୋର୍ଟ ସମଝୋ - ପରିବାର ସାରାଂଶ',
      dateLabel: 'ରିପୋର୍ଟ ତାରିଖ',
      patientLabel: 'ନାମ / ବୟସ',
      statusLabel: 'ମୁଖ୍ୟ ସ୍ଥିତି',
      urgencyLabel: 'କେତେ ଶୀଘ୍ର ଦେଖାଇବେ',
      scansCombined: 'ମିଶାଯାଇଥିବା ରିପୋର୍ଟ',
      keyFindingsLabel: 'ଧ୍ୟାନ ଦେବା ଯୋଗ୍ୟ ପରୀକ୍ଷା',
      allNormalLine: 'ସମସ୍ତ ପରୀକ୍ଷିତ ମୂଲ୍ୟ ସ୍ୱାଭାବିକ ସୀମାରେ ଅଛି।',
      moreCount: (n: number) => `ଆଉ ${n}ଟି ପରୀକ୍ଷା ପ୍ରଭାବିତ ଅଛି (ସମ୍ପୂର୍ଣ୍ଣ ବିବରଣୀ ପାଇଁ PDF ଦେଖନ୍ତୁ)।`,
      stepsLabel: 'ସୁରକ୍ଷିତ ପରବର୍ତ୍ତୀ ପଦକ୍ଷେପ',
      questionsLabel: 'ଡାକ୍ତରଙ୍କୁ ପଚାରିବା ପ୍ରଶ୍ନ',
      safetyFooter: 'ଏହା ଆପଣଙ୍କ ରିପୋର୍ଟ ବୁଝିବାରେ ସାହାଯ୍ୟ କରେ। ଏହା କୌଣସି ରୋଗ ନିର୍ଣ୍ଣୟ ନୁହେଁ।',
      medHeader: 'ରିପୋର୍ଟ ସମଝୋ - ଔଷଧ ସୂଚନା',
      medNameLabel: 'ଔଷଧ',
      medSaltLabel: 'ମୂଳ ଉପାଦାନ',
      medPurposeLabel: 'କଣ ପାଇଁ ବ୍ୟବହୃତ',
      medHowTakeLabel: 'କିପରି ନେବେ',
      medCautionLabel: 'କେବେ ଡାକ୍ତରଙ୍କୁ ଦେଖାଇବେ',
      medExpiredWarn: 'ସତର୍କତା: ଏହି ଔଷଧର ତାରିଖ ଶେଷ ହୋଇଯାଇଥିବା ପରି ଲାଗୁଛି। ବ୍ୟବହାର କରନ୍ତୁ ନାହିଁ।',
    };
  }
  return {
    header: 'ReportSamjho - Family Summary',
    dateLabel: 'Report Date',
    patientLabel: 'Patient',
    statusLabel: 'Overall Status',
    urgencyLabel: 'When to visit',
    scansCombined: 'Combined Reports',
    keyFindingsLabel: 'Key Results to Note',
    allNormalLine: 'All checked test results look within normal healthy limits.',
    moreCount: (n: number) => `Plus ${n} more result(s) noted (see full PDF for details).`,
    stepsLabel: 'Safe Next Steps',
    questionsLabel: 'Questions for the Doctor',
    safetyFooter: 'This helps you understand your report. It is not a diagnosis.',
    medHeader: 'ReportSamjho - Medicine Summary',
    medNameLabel: 'Medicine',
    medSaltLabel: 'Active ingredient',
    medPurposeLabel: 'Commonly used for',
    medHowTakeLabel: 'How to take (as printed)',
    medCautionLabel: 'See a doctor if',
    medExpiredWarn: 'Warning: Pack appears expired. Do not use without checking.',
  };
}

export function hasPatientIdentity(report: ReportAnalysis): boolean {
  return Boolean(
    (report.patient_name && report.patient_name.trim()) ||
      (report.patient_age !== null && report.patient_age !== undefined) ||
      report.patient_gender
  );
}

export function buildCaregiverReportSummary(
  report: ReportAnalysis,
  combinedData: CombinedReportData | null,
  options: CaregiverShareOptions
): string {
  const { language, includePatientIdentity } = options;
  const h = getCaregiverHeadings(language);
  const t = translations[language];

  const reportTitle =
    report.translations?.[language]?.report_type || report.report_type;

  const lines: string[] = [h.header, ''];
  lines.push(reportTitle);

  if (report.report_date) {
    lines.push(`${h.dateLabel}: ${report.report_date}`);
  }

  if (combinedData && combinedData.scans.length > 1) {
    lines.push(`${h.scansCombined}: ${combinedData.scans.length}`);
  }

  if (includePatientIdentity && hasPatientIdentity(report)) {
    const parts: string[] = [];
    if (report.patient_name) parts.push(report.patient_name.trim());
    if (report.patient_age !== null && report.patient_age !== undefined) {
      parts.push(`${report.patient_age}y`);
    }
    if (report.patient_gender) parts.push(report.patient_gender);
    if (parts.length > 0) {
      lines.push(`${h.patientLabel}: ${parts.join(', ')}`);
    }
  }

  lines.push('');
  lines.push(`${h.statusLabel}: ${getStatusLine(report, language)}`);
  lines.push(`${h.urgencyLabel}: ${getUrgencyLine(report.urgency, language)}`);

  const abnormal = report.findings.filter((f) => f.status !== 'normal');
  lines.push('');
  if (abnormal.length > 0) {
    lines.push(`${h.keyFindingsLabel}:`);
    const shown = abnormal.slice(0, 5);
    for (const f of shown) {
      const fName = f.translations?.[language]?.name || f.name;
      const gauge = computeFindingGauge(f, language);
      const valText = `${f.value}${f.unit ? ` ${f.unit}` : ''}`.trim();
      const rangeNote = gauge ? ` (${gauge.summaryLine})` : '';
      const shortNote =
        f.translations?.[language]?.short_explanation || f.short_explanation;
      lines.push(`- ${fName}: ${valText} [${f.status.toUpperCase()}]`);
      if (shortNote) {
        lines.push(`  ${shortNote}${rangeNote}`);
      } else if (rangeNote) {
        lines.push(`  ${rangeNote.trim()}`);
      }
    }
    if (abnormal.length > shown.length) {
      lines.push(`- ${h.moreCount(abnormal.length - shown.length)}`);
    }
  } else {
    lines.push(h.allNormalLine);
  }

  const safeSteps =
    report.translations?.[language]?.safe_steps || report.safe_steps || [];
  if (safeSteps.length > 0) {
    lines.push('');
    lines.push(`${h.stepsLabel}:`);
    safeSteps.slice(0, 2).forEach((step) => {
      lines.push(`- ${step}`);
    });
  }

  const questions =
    report.translations?.[language]?.doctor_questions ||
    report.doctor_questions ||
    [];
  if (questions.length > 0) {
    lines.push('');
    lines.push(`${h.questionsLabel}:`);
    questions.slice(0, 2).forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q}`);
    });
  }

  lines.push('');
  lines.push(h.safetyFooter);
  lines.push(`-- ${t.shareSignOff}`);

  return lines.join('\n');
}

export function buildCaregiverMedicineSummary(
  medicine: MedicineAnalysis,
  language: SupportedLanguage
): string {
  const h = getCaregiverHeadings(language);
  const t = translations[language];
  const mt = medicineTranslations[language];
  const tr = medicine.translations?.[language];

  const brand = tr?.brand || medicine.medicine.brand;
  const salt = tr?.salt || medicine.medicine.salt;
  const purpose = tr?.purpose || medicine.purpose || mt.notVerifiedFallback;
  const howToTake =
    tr?.how_to_take_as_printed ||
    medicine.how_to_take_as_printed ||
    mt.howToTakeDefault;
  const warning =
    (tr?.side_effects_see_doctor || medicine.side_effects_see_doctor || [])[0];

  const lines: string[] = [h.medHeader, ''];
  lines.push(
    `${h.medNameLabel}: ${brand}${
      medicine.medicine.strength ? ` (${medicine.medicine.strength})` : ''
    }`
  );
  if (salt) lines.push(`${h.medSaltLabel}: ${salt}`);
  if (medicine.medicine.is_expired) {
    lines.push(h.medExpiredWarn);
  }
  lines.push('');
  lines.push(`${h.medPurposeLabel}: ${purpose}`);
  lines.push(`${h.medHowTakeLabel}: ${howToTake}`);
  if (warning) {
    lines.push(`${h.medCautionLabel}: ${warning}`);
  }
  lines.push('');
  lines.push(mt.medicineFooter);
  lines.push(`-- ${t.shareSignOff}`);

  return lines.join('\n');
}

export function getWhatsAppShareHref(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function getSmsShareHref(text: string): string {
  return `sms:?body=${encodeURIComponent(text)}`;
}

export async function copySummaryText(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
