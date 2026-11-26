import React, { useMemo, useState } from 'react';
import { CombinedReportData, ReportAnalysis } from '../types/report';
import { MedicineAnalysis } from '../types/medicine';
import { SupportedLanguage } from '../utils/translations';
import {
  buildCaregiverMedicineSummary,
  buildCaregiverReportSummary,
  copySummaryText,
  getSmsShareHref,
  getWhatsAppShareHref,
  hasPatientIdentity,
} from '../utils/shareSummary';
import {
  X,
  MessageCircle,
  MessageSquare,
  Copy,
  Check,
  Share2,
  UserCheck,
  Languages,
} from 'lucide-react';

export type ShareSummarySource =
  | {
      kind: 'report';
      report: ReportAnalysis;
      combinedData: CombinedReportData | null;
    }
  | {
      kind: 'medicine';
      medicine: MedicineAnalysis;
    };

interface ShareSummaryModalProps {
  source: ShareSummarySource;
  initialLanguage: SupportedLanguage;
  onClose: () => void;
}

function getModalCopy(lang: SupportedLanguage) {
  if (lang === 'hi') {
    return {
      title: 'परिवार या डॉक्टर को भेजें',
      subtitle: 'कम इंटरनेट पर भी आसानी से भेजने के लिए छोटा सारांश।',
      languageLabel: 'सारांश की भाषा',
      includeName: 'मेरा नाम / उम्र जोड़ें',
      previewLabel: 'भेजे जाने वाले संदेश का पूर्वावलोकन',
      whatsappBtn: 'WhatsApp पर भेजें',
      copyBtn: 'सारांश कॉपी करें',
      copiedBtn: 'कॉपी हो गया!',
      smsBtn: 'SMS भेजें',
      moreAppsBtn: 'अन्य ऐप्स',
      copyError: 'कॉपी नहीं हो सका। ऊपर से टेक्स्ट चुनकर कॉपी करें।',
    };
  }
  if (lang === 'or') {
    return {
      title: 'ପରିବାର କିମ୍ବା ଡାକ୍ତରଙ୍କୁ ପଠାନ୍ତୁ',
      subtitle: 'କମ୍ ଇଣ୍ଟରନେଟରେ ମଧ୍ୟ ସହଜରେ ପଠାଇବା ପାଇଁ ଛୋଟ ସାରାଂଶ।',
      languageLabel: 'ସାରାଂଶ ଭାଷା',
      includeName: 'ମୋର ନାମ / ବୟସ ଯୋଡ଼ନ୍ତୁ',
      previewLabel: 'ପଠାଯିବାକୁ ଥିବା ବାର୍ତ୍ତାର ପୂର୍ବାବଲୋକନ',
      whatsappBtn: 'WhatsApp ରେ ପଠାନ୍ତୁ',
      copyBtn: 'ସାରାଂଶ କପି କରନ୍ତୁ',
      copiedBtn: 'କପି ହୋଇଗଲା!',
      smsBtn: 'SMS ପଠାନ୍ତୁ',
      moreAppsBtn: 'ଅନ୍ୟ ଆପ୍ସ',
      copyError: 'କପି ହୋଇପାରିଲା ନାହିଁ। ଉପରୁ ଟେକ୍ସଟ୍ ବାଛି କପି କରନ୍ତୁ।',
    };
  }
  return {
    title: 'Share Family Summary',
    subtitle: 'Short plain-language summary for family, ASHA worker, or WhatsApp.',
    languageLabel: 'Summary Language',
    includeName: 'Include my name / age',
    previewLabel: 'Message preview',
    whatsappBtn: 'Send on WhatsApp',
    copyBtn: 'Copy Summary',
    copiedBtn: 'Copied!',
    smsBtn: 'Send SMS',
    moreAppsBtn: 'More Apps',
    copyError: 'Could not copy automatically. You can select the text above.',
  };
}

export const ShareSummaryModal: React.FC<ShareSummaryModalProps> = ({
  source,
  initialLanguage,
  onClose,
}) => {
  const [summaryLang, setSummaryLang] = useState<SupportedLanguage>(initialLanguage);
  const [includePatientIdentity, setIncludePatientIdentity] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const ui = getModalCopy(summaryLang);

  const showIdentityToggle =
    source.kind === 'report' && hasPatientIdentity(source.report);

  const availableLanguages = useMemo<SupportedLanguage[]>(() => {
    if (source.kind === 'report') {
      const langs: SupportedLanguage[] = ['en'];
      if (source.report.translations?.hi?.report_type || initialLanguage === 'hi') {
        langs.push('hi');
      }
      if (source.report.translations?.or?.report_type || initialLanguage === 'or') {
        langs.push('or');
      }
      return Array.from(new Set(langs));
    }
    const langs: SupportedLanguage[] = ['en'];
    if (source.medicine.translations?.hi?.purpose || initialLanguage === 'hi') {
      langs.push('hi');
    }
    if (source.medicine.translations?.or?.purpose || initialLanguage === 'or') {
      langs.push('or');
    }
    return Array.from(new Set(langs));
  }, [source, initialLanguage]);

  const summaryText = useMemo(() => {
    if (source.kind === 'report') {
      return buildCaregiverReportSummary(source.report, source.combinedData, {
        language: summaryLang,
        includePatientIdentity,
      });
    }
    return buildCaregiverMedicineSummary(source.medicine, summaryLang);
  }, [source, summaryLang, includePatientIdentity]);

  const titleText =
    source.kind === 'report'
      ? source.report.translations?.[summaryLang]?.report_type || source.report.report_type
      : source.medicine.translations?.[summaryLang]?.brand || source.medicine.medicine.brand;

  const whatsAppHref = useMemo(() => getWhatsAppShareHref(summaryText), [summaryText]);
  const smsHref = useMemo(() => getSmsShareHref(summaryText), [summaryText]);
  const canWebShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    setCopyError(false);
    const ok = await copySummaryText(summaryText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } else {
      setCopyError(true);
    }
  };

  const handleNativeShare = async () => {
    if (!canWebShare) return;
    try {
      await navigator.share({
        title: titleText,
        text: summaryText,
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[var(--color-text)]/50 p-0 sm:p-4 print:hidden"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ui.title}
        className="rs-card w-full sm:max-w-md rounded-b-none sm:rounded-[16px] p-5 sm:p-6 max-h-[90vh] overflow-y-auto space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--color-divider)]">
          <div className="space-y-1 min-w-0">
            <h3 className="text-xl font-extrabold text-[var(--color-text)] leading-tight">
              {ui.title}
            </h3>
            <p className="text-sm font-medium text-[var(--color-text-secondary)]">
              {ui.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] rounded-full bg-[var(--color-surface-subtle)] flex items-center justify-center text-[var(--color-text-secondary)] shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Picker (only if multiple ready languages exist) */}
        {availableLanguages.length > 1 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--color-text-secondary)]">
              <Languages className="w-4 h-4 text-[var(--color-brand)]" />
              <span>{ui.languageLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              {availableLanguages.map((code) => {
                const label =
                  code === 'en' ? 'English' : code === 'hi' ? 'हिन्दी' : 'ଓଡ଼ିଆ';
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSummaryLang(code)}
                    className={`flex-1 min-h-[44px] py-2 px-3 rounded-[12px] text-sm font-extrabold transition whitespace-nowrap ${
                      summaryLang === code
                        ? 'bg-[var(--color-brand)] text-white shadow-[var(--shadow-card)]'
                        : 'bg-[var(--color-bg)] text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Privacy Toggle (default OFF) */}
        {showIdentityToggle && (
          <label className="flex items-center gap-3 rounded-[12px] bg-[var(--color-bg)] px-3.5 py-3 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={includePatientIdentity}
              onChange={(e) => setIncludePatientIdentity(e.target.checked)}
              className="w-5 h-5 accent-[#0F766E] rounded"
            />
            <UserCheck className="w-4 h-4 text-[var(--color-brand)] shrink-0" />
            <span className="text-sm font-bold text-[var(--color-text)]">
              {ui.includeName}
            </span>
          </label>
        )}

        {/* Short Text Preview */}
        <div className="space-y-1.5">
          <p className="text-xs font-extrabold text-[var(--color-text-secondary)]">
            {ui.previewLabel}
          </p>
          <div className="rounded-[14px] bg-[var(--color-bg)] p-3.5 max-h-52 overflow-y-auto border border-[var(--color-divider)]">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--color-text)] select-all">
              {summaryText}
            </pre>
          </div>
        </div>

        {copyError && (
          <p className="text-sm font-bold text-[var(--color-danger)] text-center">
            {ui.copyError}
          </p>
        )}

        {/* 1-Tap Action Buttons */}
        <div className="space-y-2.5 pt-1">
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="rs-btn-primary w-full min-h-[48px] py-3 px-4 flex items-center justify-center gap-2 text-base font-extrabold"
          >
            <MessageCircle className="w-5 h-5 shrink-0" />
            <span>{ui.whatsappBtn}</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className={`w-full min-h-[48px] rounded-[16px] py-3 px-4 flex items-center justify-center gap-2 text-base font-extrabold transition ${
              copied
                ? 'bg-[var(--color-normal-soft)] text-[var(--color-normal)]'
                : 'bg-[var(--color-surface-subtle)] hover:bg-[var(--color-divider)] text-[var(--color-text)]'
            }`}
          >
            {copied ? (
              <Check className="w-5 h-5 shrink-0" />
            ) : (
              <Copy className="w-5 h-5 shrink-0 text-[var(--color-brand)]" />
            )}
            <span>{copied ? ui.copiedBtn : ui.copyBtn}</span>
          </button>

          <div className={`grid gap-2.5 ${canWebShare ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <a
              href={smsHref}
              className="min-h-[44px] rounded-[14px] border border-[var(--color-divider)] bg-[var(--color-surface)] hover:bg-[var(--color-bg)] text-[var(--color-text)] py-2.5 px-3 flex items-center justify-center gap-2 text-sm font-bold transition"
            >
              <MessageSquare className="w-4 h-4 text-[var(--color-brand)] shrink-0" />
              <span>{ui.smsBtn}</span>
            </a>

            {canWebShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="min-h-[44px] rounded-[14px] border border-[var(--color-divider)] bg-[var(--color-surface)] hover:bg-[var(--color-bg)] text-[var(--color-text)] py-2.5 px-3 flex items-center justify-center gap-2 text-sm font-bold transition"
              >
                <Share2 className="w-4 h-4 text-[var(--color-brand)] shrink-0" />
                <span>{ui.moreAppsBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
