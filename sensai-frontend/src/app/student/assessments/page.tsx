"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  BookMarked, BookCheck, Award, Star, Upload, PenLine,
  FileText, CheckCircle2, Clock, AlertCircle, ChevronRight,
  X, Bold, Italic, Underline, List, ListOrdered, AlignLeft,
  Paperclip, Trash2, Eye, RotateCcw,
} from "lucide-react";
import { useStudent } from "@/context/StudentContext";
import { useCourseStore } from "@/context/CourseContext";
import { Assignment, Submission } from "@/lib/courseStore";

const STUDENT_ID = "student-1";

// ── helpers ────────────────────────────────────────────────────
function dueBadge(dueDate: string) {
  const due  = new Date(dueDate);
  const now  = new Date();
  const diff = Math.ceil((due.getTime() - now.getTime()) / 86_400_000);
  if (diff < 0)  return { label: "Overdue",     cls: "bg-red-100 text-red-700 border border-red-200" };
  if (diff <= 3) return { label: `Due in ${diff}d`, cls: "bg-amber-100 text-amber-700 border border-amber-200" };
  return { label: `Due ${due.toLocaleDateString("en-GB", { day:"2-digit", month:"short" })}`, cls: "bg-emerald-50 text-emerald-700 border border-emerald-200" };
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

function wordCount(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

// ── RichTextEditor ─────────────────────────────────────────────
function RichEditor({
  value, onChange, maxWords,
}: { value: string; onChange: (v: string) => void; maxWords?: number }) {
  const editorRef = useRef<HTMLDivElement>(null);

  const exec = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
    onChange(editorRef.current?.innerHTML ?? "");
  };

  const handleInput = () => {
    onChange(editorRef.current?.innerHTML ?? "");
  };

  // initialise content once
  useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML && value) {
      editorRef.current.innerHTML = value;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const plainText = editorRef.current?.innerText ?? "";
  const wc = wordCount(plainText);
  const over = maxWords ? wc > maxWords : false;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {/* toolbar */}
      <div className="flex items-center gap-0.5 px-2 py-1.5 bg-gray-50 border-b border-gray-200 flex-wrap">
        {[
          { icon: Bold,         cmd: "bold",          title: "Bold" },
          { icon: Italic,       cmd: "italic",        title: "Italic" },
          { icon: Underline,    cmd: "underline",     title: "Underline" },
        ].map(({ icon: Icon, cmd, title }) => (
          <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }}
            title={title}
            className="w-7 h-7 flex items-center justify-center rounded hover:bg-indigo-100 text-gray-600 hover:text-indigo-700 transition-colors">
            <Icon size={13} />
          </button>
        ))}
        <div className="w-px h-4 bg-gray-300 mx-1" />
        <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "h2"); }}
          title="Heading"
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-indigo-100 text-gray-600 hover:text-indigo-700 text-xs font-bold transition-colors">
          H2
        </button>
        <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "h3"); }}
          title="Sub-heading"
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-indigo-100 text-gray-600 hover:text-indigo-700 text-xs font-semibold transition-colors">
          H3
        </button>
        <button onMouseDown={e => { e.preventDefault(); exec("formatBlock", "p"); }}
          title="Paragraph"
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-indigo-100 text-gray-600 hover:text-indigo-700 transition-colors">
          <AlignLeft size={13} />
        </button>
        <div className="w-px h-4 bg-gray-300 mx-1" />
        <button onMouseDown={e => { e.preventDefault(); exec("insertUnorderedList"); }}
          title="Bullet list"
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-indigo-100 text-gray-600 hover:text-indigo-700 transition-colors">
          <List size={13} />
        </button>
        <button onMouseDown={e => { e.preventDefault(); exec("insertOrderedList"); }}
          title="Numbered list"
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-indigo-100 text-gray-600 hover:text-indigo-700 transition-colors">
          <ListOrdered size={13} />
        </button>
        <div className="w-px h-4 bg-gray-300 mx-1" />
        <button onMouseDown={e => { e.preventDefault(); exec("removeFormat"); }}
          title="Clear formatting"
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-red-100 text-gray-500 hover:text-red-600 transition-colors">
          <RotateCcw size={12} />
        </button>
        {maxWords && (
          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-mono ${over ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500"}`}>
            {wc} / {maxWords} words
          </span>
        )}
      </div>
      {/* editable area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        className="min-h-[240px] p-4 text-sm text-gray-800 focus:outline-none prose prose-sm max-w-none"
        data-placeholder="Start writing your assignment here…"
        style={{ lineHeight: "1.75" }}
      />
      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        [contenteditable] h2 { font-size: 1.1rem; font-weight: 700; margin: 0.75rem 0 0.25rem; }
        [contenteditable] h3 { font-size: 0.95rem; font-weight: 600; margin: 0.5rem 0 0.25rem; }
        [contenteditable] ul  { list-style: disc;    padding-left: 1.5rem; margin: 0.25rem 0; }
        [contenteditable] ol  { list-style: decimal; padding-left: 1.5rem; margin: 0.25rem 0; }
        [contenteditable] p   { margin: 0.25rem 0; }
      `}</style>
    </div>
  );
}

// ── DropZone ───────────────────────────────────────────────────
const ACCEPTED = [".doc",".docx",".pdf",".txt",".odt",".rtf"];
const ACCEPT_ATTR = ACCEPTED.join(",");

function DropZone({ file, onFile, onClear }: {
  file: File | null;
  onFile: (f: File) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) onFile(f);
  }, [onFile]);

  if (file) {
    return (
      <div className="flex items-center gap-3 p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <FileText size={20} className="text-indigo-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800 truncate">{file.name}</p>
          <p className="text-xs text-gray-400">{formatBytes(file.size)} · {file.type || "document"}</p>
        </div>
        <button onClick={onClear} className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-red-100 text-gray-400 hover:text-red-600 transition-colors">
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`flex flex-col items-center justify-center gap-3 p-10 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
        dragOver ? "border-indigo-400 bg-indigo-50" : "border-gray-200 bg-gray-50 hover:border-indigo-300 hover:bg-indigo-50/50"
      }`}
    >
      <div className="w-12 h-12 bg-white border border-gray-200 rounded-xl flex items-center justify-center shadow-sm">
        <Upload size={22} className="text-indigo-400" />
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-700">Drop your file here or <span className="text-indigo-600 underline">browse</span></p>
        <p className="text-xs text-gray-400 mt-1">Supported: .doc, .docx, .pdf, .txt, .odt, .rtf · Max 20 MB</p>
      </div>
      <input ref={inputRef} type="file" accept={ACCEPT_ATTR} className="hidden"
        onChange={e => { if (e.target.files?.[0]) onFile(e.target.files[0]); }} />
    </div>
  );
}

// ── SubmitModal ────────────────────────────────────────────────
function SubmitModal({ assignment, existing, onClose, onSubmit }: {
  assignment: Assignment;
  existing?: Submission;
  onClose: () => void;
  onSubmit: (data: Omit<Submission, "id" | "submittedAt" | "status">) => void;
}) {
  const types   = assignment.submissionTypes ?? ["text", "file"];
  const canFile = types.includes("file");
  const canText = types.includes("text");
  const defaultTab = existing?.type ?? (canText ? "text" : "file");

  const [tab, setTab]       = useState<"text" | "file">(defaultTab as "text" | "file");
  const [html, setHtml]     = useState(existing?.type === "text" ? (existing.textContent ?? "") : "");
  const [file, setFile]     = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const plainWordCount = wordCount(
    typeof document !== "undefined"
      ? (() => { const d = document.createElement("div"); d.innerHTML = html; return d.innerText; })()
      : html
  );
  const overLimit = assignment.maxWords ? plainWordCount > assignment.maxWords : false;

  const canSubmit = tab === "text"
    ? html.trim().length > 10 && !overLimit
    : file !== null;

  const handleSubmit = () => {
    setSubmitting(true);
    if (tab === "file" && file) {
      onSubmit({ assignmentId: assignment.id, studentId: STUDENT_ID, type: "file", fileName: file.name, fileSize: file.size, fileType: file.type });
    } else {
      const div = document.createElement("div"); div.innerHTML = html;
      onSubmit({ assignmentId: assignment.id, studentId: STUDENT_ID, type: "text", textContent: html, wordCount: wordCount(div.innerText) });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col">
        {/* header */}
        <div className="flex items-start justify-between p-5 border-b border-gray-100">
          <div>
            <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-0.5">{assignment.courseTitle}</p>
            <h2 className="text-base font-bold text-gray-900">{assignment.title}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors mt-0.5">
            <X size={16} />
          </button>
        </div>

        {/* description */}
        <div className="px-5 py-3 bg-amber-50 border-b border-amber-100">
          <p className="text-xs text-amber-800 leading-relaxed">{assignment.description}</p>
          {assignment.maxWords && (
            <p className="text-xs font-semibold text-amber-700 mt-1">Word limit: {assignment.maxWords} words</p>
          )}
        </div>

        {/* tabs */}
        {canFile && canText && (
          <div className="flex border-b border-gray-100 px-5">
            {(["text", "file"] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  tab === t ? "border-indigo-600 text-indigo-700" : "border-transparent text-gray-500 hover:text-gray-700"
                }`}>
                {t === "text" ? <><PenLine size={14} /> Write Online</> : <><Paperclip size={14} /> Upload Document</>}
              </button>
            ))}
          </div>
        )}

        {/* content */}
        <div className="p-5 flex-1">
          {tab === "text" ? (
            <RichEditor value={html} onChange={setHtml} maxWords={assignment.maxWords} />
          ) : (
            <DropZone file={file} onFile={setFile} onClear={() => setFile(null)} />
          )}
        </div>

        {/* footer */}
        <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 font-medium">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="px-5 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-2">
            {submitting ? "Submitting…" : <><CheckCircle2 size={15} /> Submit Assignment</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── ViewModal ──────────────────────────────────────────────────
function ViewModal({ submission, assignment, onClose }: {
  submission: Submission; assignment: Assignment; onClose: () => void;
}) {
  const statusMap = {
    submitted: { label: "Submitted",  cls: "bg-blue-100 text-blue-700" },
    reviewed:  { label: "Reviewed",   cls: "bg-amber-100 text-amber-700" },
    graded:    { label: "Graded",     cls: "bg-emerald-100 text-emerald-700" },
  };
  const s = statusMap[submission.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between p-5 border-b border-gray-100">
          <div>
            <p className="text-xs text-indigo-600 font-semibold uppercase tracking-wide mb-0.5">{assignment.courseTitle}</p>
            <h2 className="text-base font-bold text-gray-900">{assignment.title}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.cls}`}>{s.label}</span>
            <span className="text-xs text-gray-400">{new Date(submission.submittedAt).toLocaleString()}</span>
            {submission.grade !== undefined && (
              <span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full ml-auto">
                Grade: {submission.grade} / 100
              </span>
            )}
          </div>

          {submission.type === "file" ? (
            <div className="flex items-center gap-3 p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                <FileText size={20} className="text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">{submission.fileName}</p>
                <p className="text-xs text-gray-400">{formatBytes(submission.fileSize ?? 0)}</p>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-xs text-gray-500 mb-2 font-medium flex items-center gap-1">
                <PenLine size={12} /> Written submission · {submission.wordCount} words
              </p>
              <div
                className="text-sm text-gray-700 p-4 bg-gray-50 border border-gray-200 rounded-xl leading-relaxed prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: submission.textContent ?? "" }}
              />
            </div>
          )}

          {submission.mentorFeedback && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-xs font-semibold text-amber-700 mb-1">Mentor Feedback</p>
              <p className="text-sm text-amber-900">{submission.mentorFeedback}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────
export default function StudentAssessmentsPage() {
  const { student } = useStudent();
  const { assignments, submissions, submitAssignment, refresh } = useCourseStore();

  const [filter, setFilter]     = useState<"all" | "pending" | "submitted" | "overdue">("all");
  const [activeModal, setActiveModal] = useState<"submit" | "view" | null>(null);
  const [selected, setSelected] = useState<Assignment | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  const getSubmission = useCallback((aId: string) =>
    submissions.find(s => s.assignmentId === aId && s.studentId === STUDENT_ID),
  [submissions]);

  const pending   = assignments.filter(a => !getSubmission(a.id));
  const submitted = assignments.filter(a =>  getSubmission(a.id));
  const overdue   = pending.filter(a => new Date(a.dueDate) < new Date());

  const displayed = assignments.filter(a => {
    if (filter === "pending")   return !getSubmission(a.id);
    if (filter === "submitted") return  getSubmission(a.id);
    if (filter === "overdue")   return !getSubmission(a.id) && new Date(a.dueDate) < new Date();
    return true;
  }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const handleSubmit = (data: Omit<Submission, "id" | "submittedAt" | "status">) => {
    submitAssignment(data);
    setSuccessId(data.assignmentId);
    setActiveModal(null);
    setSelected(null);
    refresh();
    setTimeout(() => setSuccessId(null), 3000);
  };

  const stats = [
    { label: "Total",     icon: BookMarked, value: assignments.length, cls: "text-indigo-600 bg-indigo-50" },
    { label: "Pending",   icon: Clock,      value: pending.length,     cls: "text-amber-600 bg-amber-50" },
    { label: "Submitted", icon: BookCheck,  value: submitted.length,   cls: "text-emerald-600 bg-emerald-50" },
    { label: "Overdue",   icon: AlertCircle,value: overdue.length,     cls: "text-red-600 bg-red-50" },
    { label: "Badges",    icon: Award,      value: student.badges,     cls: "text-purple-600 bg-purple-50" },
  ];

  return (
    <div className="space-y-4">
      {/* success toast */}
      {successId && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-emerald-600 text-white text-sm font-semibold px-4 py-3 rounded-xl shadow-lg">
          <CheckCircle2 size={16} /> Assignment submitted successfully!
        </div>
      )}

      {/* stats bar */}
      <div className="grid grid-cols-5 gap-3">
        {stats.map(({ label, icon: Icon, value, cls }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-xl p-3 flex items-center gap-2.5 shadow-sm">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cls}`}>
              <Icon size={15} />
            </div>
            <div>
              <p className="text-xs text-gray-400">{label}</p>
              <p className="text-base font-bold text-gray-800 leading-none">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* filter tabs + heading */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">My Assignments</h2>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {(["all","pending","submitted","overdue"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                filter === f ? "bg-white text-indigo-700 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* assignment list */}
      {displayed.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
          <BookMarked size={36} className="mb-3 opacity-40" />
          <p className="text-sm">No assignments in this category</p>
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map(a => {
            const sub   = getSubmission(a.id);
            const badge = dueBadge(a.dueDate);
            const isOverdue = new Date(a.dueDate) < new Date() && !sub;

            return (
              <div key={a.id}
                className={`bg-white border rounded-xl p-4 shadow-sm transition-shadow hover:shadow-md ${
                  isOverdue ? "border-red-200" : successId === a.id ? "border-emerald-300" : "border-gray-100"
                }`}>
                <div className="flex items-start gap-3">
                  {/* icon */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    sub ? "bg-emerald-50" : isOverdue ? "bg-red-50" : "bg-indigo-50"
                  }`}>
                    {sub
                      ? <CheckCircle2 size={18} className="text-emerald-500" />
                      : isOverdue
                        ? <AlertCircle size={18} className="text-red-500" />
                        : <BookMarked size={18} className="text-indigo-500" />}
                  </div>

                  {/* content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <p className="text-xs font-semibold text-indigo-600 mb-0.5">{a.courseTitle}</p>
                        <h3 className="text-sm font-bold text-gray-800">{a.title}</h3>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badge.cls}`}>{badge.label}</span>
                        {sub && (
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            sub.status === "graded" ? "bg-emerald-100 text-emerald-700"
                            : sub.status === "reviewed" ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700"
                          }`}>{sub.status}</span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{a.description}</p>

                    {/* submission type chips */}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {(a.submissionTypes ?? ["text", "file"]).map(t => (
                        <span key={t} className="flex items-center gap-1 text-xs bg-gray-50 border border-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                          {t === "text" ? <><PenLine size={10} /> Write Online</> : <><Paperclip size={10} /> Upload File</>}
                        </span>
                      ))}
                      {a.maxWords && (
                        <span className="text-xs text-gray-400">· max {a.maxWords} words</span>
                      )}
                      {sub?.type === "file" && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <FileText size={10} /> {sub.fileName}
                        </span>
                      )}
                      {sub?.type === "text" && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <PenLine size={10} /> {sub.wordCount} words written
                        </span>
                      )}
                    </div>
                  </div>

                  {/* action */}
                  <div className="flex gap-2 flex-shrink-0 mt-1">
                    {sub ? (
                      <button
                        onClick={() => { setSelected(a); setActiveModal("view"); }}
                        className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors">
                        <Eye size={13} /> View
                      </button>
                    ) : (
                      <button
                        onClick={() => { setSelected(a); setActiveModal("submit"); }}
                        className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                          isOverdue
                            ? "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                            : "bg-indigo-600 text-white hover:bg-indigo-700"
                        }`}>
                        Submit <ChevronRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      {activeModal === "submit" && selected && (
        <SubmitModal
          assignment={selected}
          existing={getSubmission(selected.id)}
          onClose={() => { setActiveModal(null); setSelected(null); }}
          onSubmit={handleSubmit}
        />
      )}
      {activeModal === "view" && selected && getSubmission(selected.id) && (
        <ViewModal
          submission={getSubmission(selected.id)!}
          assignment={selected}
          onClose={() => { setActiveModal(null); setSelected(null); }}
        />
      )}
    </div>
  );
}
