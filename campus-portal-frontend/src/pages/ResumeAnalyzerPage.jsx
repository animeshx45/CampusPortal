import { useRef, useState } from 'react';
import { Check, Copy, FileText, Sparkles, Trash2, UploadCloud } from 'lucide-react';
import { chatApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const MAX_FILE_SIZE_MB = 10;

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeAnalyzerPage() {
  const { user } = useAuth();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSelectFile = (selected) => {
    if (!selected) return;
    if (selected.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      toast.error(`File must be smaller than ${MAX_FILE_SIZE_MB} MB.`);
      return;
    }
    setFile(selected);
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) handleSelectFile(dropped);
  };

  const handleAnalyze = async () => {
    if (!file || analyzing) return;
    setAnalyzing(true);
    setError('');
    setReport('');

    try {
      const res = await chatApi.analyzeResume(file);
      const text =
        typeof res.data === 'string'
          ? res.data.trim()
          : res.data?.report || res.data?.message || JSON.stringify(res.data);
      setReport(text || 'No analysis returned.');
      toast.success('Resume analysis complete!');
    } catch (err) {
      const status = err.response?.status;
      const msg =
        (typeof err.response?.data === 'string' ? err.response.data : err.response?.data?.message) ||
        (status === 403
          ? 'Only Student accounts can access Resume Analyzer.'
          : status === 405
          ? 'Backend endpoint expects POST on /api/resumeAnalyser (update @GetMapping to @PostMapping).'
          : 'Could not analyze resume. Please try again.');
      setError(msg);
      toast.error(msg);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCopy = async () => {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Could not copy report.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-3.5 h-3.5" />
            AI Career Copilot
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mt-0.5">
            Resume Analyzer
          </h1>
          <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 mt-1">
            Upload your resume to get an instant AI report covering strengths, gaps, and improvements.
          </p>
        </div>

        {user?.role && user.role !== 'STUDENT' && (
          <span className="text-[11.5px] px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 text-amber-700 dark:text-amber-300">
            Note: Endpoint is restricted to Student accounts
          </span>
        )}
      </div>

      {/* Upload Box */}
      <div className="syncra-card p-5 space-y-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`rounded-xl border border-dashed p-7 text-center transition-colors cursor-pointer ${
            dragging
              ? 'border-zinc-950 bg-zinc-100/80 dark:border-white dark:bg-white/[0.06]'
              : 'border-zinc-300 dark:border-white/15 bg-zinc-50/60 dark:bg-[#0D0D10] hover:border-zinc-400 dark:hover:border-white/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
            onChange={(e) => handleSelectFile(e.target.files?.[0])}
            className="hidden"
          />

          <div className="w-10 h-10 rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-black flex items-center justify-center mx-auto">
            <UploadCloud className="w-5 h-5" />
          </div>

          <p className="mt-3 text-[13.5px] font-semibold text-zinc-950 dark:text-white">
            Click to upload or drag and drop your resume
          </p>
          <p className="mt-1 text-[12px] text-zinc-500 dark:text-zinc-400">
            PDF, DOCX, PNG, or JPG up to {MAX_FILE_SIZE_MB} MB
          </p>
        </div>

        {/* Selected File Row */}
        {file && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-zinc-50 dark:bg-[#111113] border border-zinc-200 dark:border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-zinc-950 dark:text-white truncate">
                  {file.name}
                </p>
                <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400">
                  {formatBytes(file.size)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setReport('');
                  setError('');
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                disabled={analyzing}
                className="syncra-btn-ghost h-9 px-3 inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>

              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing}
                className="syncra-btn-primary h-9 px-4 inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{analyzing ? 'Analyzing...' : 'Analyze Resume'}</span>
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40 text-[12.5px] text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}
      </div>

      {/* Analysis Output */}
      {analyzing && (
        <div className="syncra-card p-6 flex items-center gap-3 text-[13px] text-zinc-600 dark:text-zinc-300">
          <span className="w-4 h-4 rounded-full border-2 border-zinc-300 border-t-zinc-950 dark:border-white/20 dark:border-t-white animate-spin" />
          <span>Uploading resume and generating AI feedback...</span>
        </div>
      )}

      {report && !analyzing && (
        <div className="syncra-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-200/80 dark:border-white/[0.08]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <h2 className="text-[14.5px] font-semibold text-zinc-950 dark:text-white">
                AI Resume Report
              </h2>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="syncra-btn-ghost h-8 px-2.5 text-[12px] inline-flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="text-[13.5px] leading-relaxed text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap">
            {report}
          </div>
        </div>
      )}
    </div>
  );
}
