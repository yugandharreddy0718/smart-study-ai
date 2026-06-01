import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Upload as UploadIcon, FileText, Image as ImageIcon, Sparkles, X, BrainCircuit, BookOpen, Lightbulb, GraduationCap, CheckCircle2, RotateCcw } from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { cn } from '../lib/utils';
import { cleanMathText } from '../lib/mathUtils';
import ReactMarkdown from 'react-markdown';

export default function Upload() {
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    setError(null);
    try {
      // Helper function to read file as base64
      const fileToBase64 = (f: File): Promise<{ mimeType: string, data: string }> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const resultString = reader.result as string;
            const commaIndex = resultString.indexOf(',');
            const base64Data = commaIndex !== -1 ? resultString.slice(commaIndex + 1) : resultString;
            resolve({
              mimeType: f.type || 'image/jpeg',
              data: base64Data
            });
          };
          reader.onerror = () => reject(new Error("Failed to read the file. Please try another file."));
          reader.readAsDataURL(f);
        });
      };

      const fileData = await fileToBase64(file);
      const summary = await geminiService.generateSummaryFromMultimodal(fileData);
      
      if (!summary) {
        throw new Error("Could not extract insights from this file. Please try a clearer image or a different file type.");
      }
      
      setResult({ text: file.name, summary });
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Something went wrong during analysis.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="text-center space-y-3">
        <h2 className="font-display font-bold text-5xl tracking-tight text-slate-900">AI Lesson Lab</h2>
        <p className="text-slate-500 font-medium text-lg max-w-xl mx-auto">Upload your notes or textbook pages to generate instant summaries, quizzes, and deep insights.</p>
      </div>

      {!result ? (
        <div className="relative">
          <div 
            className={cn(
              "p-16 md:p-24 rounded-[4rem] border-4 border-dashed transition-all duration-500 flex flex-col items-center justify-center gap-8 relative overflow-hidden group",
              file ? "border-brand-primary bg-brand-primary/5 shadow-2xl" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 bg-white shadow-sm"
            )}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const dropped = e.dataTransfer.files[0];
              if (dropped) setFile(dropped);
            }}
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none">
               <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--color-brand-primary)_1px,_transparent_1px)] bg-[length:24px_24px]" />
            </div>

            <div className={cn(
              "w-28 h-28 rounded-[2.5rem] flex items-center justify-center transition-all duration-500 shadow-2xl", 
              file ? "bg-slate-900 text-white scale-110 rotate-[-5deg]" : "bg-slate-50 text-slate-300 group-hover:bg-white group-hover:text-brand-primary group-hover:rotate-[5deg]"
            )}>
              <UploadIcon className="w-12 h-12 stroke-[2.5]" />
            </div>
            
            {file ? (
              <div className="text-center relative z-10">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-slate-100 shadow-sm mb-4 animate-float">
                  <FileText className="w-4 h-4 text-brand-primary" />
                  <p className="font-bold text-slate-700 text-sm">{file.name}</p>
                </div>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest leading-loose">
                  Ready for AI Analysis • {(file.size / 1024).toFixed(1)} KB
                </p>
                <button 
                  onClick={() => setFile(null)}
                  className="mt-6 text-xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-2 mx-auto px-4 py-2 bg-rose-50 rounded-xl transition-all hover:scale-105 active:scale-95"
                >
                  <X className="w-4 h-4" /> RE-UPLOAD
                </button>
              </div>
            ) : (
              <div className="text-center space-y-2 relative z-10">
                <p className="font-display font-bold text-2xl text-slate-900">Drop your study material here</p>
                <p className="text-slate-400 font-medium">Supports high-res JPG, PNG, and PDF files</p>
                <div className="pt-6">
                   <div className="inline-flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] bg-slate-100 px-3 py-1 rounded-full">
                     Max 10MB per file
                   </div>
                </div>
              </div>
            )}

            <input 
              type="file" 
              className="hidden" 
              id="file-upload" 
              accept="image/*,application/pdf"
              onChange={handleFileChange}
            />
            {!file && (
              <label 
                htmlFor="file-upload"
                className="mt-4 bg-slate-900 text-white px-10 py-4 rounded-2xl font-bold cursor-pointer hover:bg-slate-800 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-slate-900/10 relative z-10"
              >
                Choose File
              </label>
            )}

            {file && (
              <button 
                onClick={handleAnalyze}
                disabled={analyzing}
                className="mt-8 bg-brand-primary text-white px-14 py-5 rounded-[2rem] font-bold flex items-center gap-4 shadow-2xl shadow-brand-primary/30 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 relative z-10 transition-all"
              >
                {analyzing ? (
                  <>
                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing with Gemini...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-6 h-6" />
                    Extract Insights
                  </>
                )}
              </button>
            )}
            
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-4 bg-rose-50 text-rose-600 rounded-2xl text-sm font-bold border border-rose-100 flex items-center gap-3"
              >
                <X className="w-5 h-5 shrink-0" />
                {error}
              </motion.div>
            )}
          </div>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Analysis Main Results */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-sm relative overflow-hidden">
               {/* Background Glow */}
               <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-primary/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4" />
               
               <div className="flex items-center justify-between mb-10 relative z-10">
                 <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-slate-900 text-brand-primary rounded-2xl flex items-center justify-center shadow-lg">
                     <BrainCircuit className="w-7 h-7" />
                   </div>
                   <div>
                     <h3 className="font-display font-bold text-3xl tracking-tight">AI Summary</h3>
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Optimized for quick reading</p>
                   </div>
                 </div>
                 <button onClick={() => setResult(null)} className="p-3 bg-slate-50 text-slate-400 hover:text-rose-500 rounded-2xl transition-all active:scale-90">
                    <RotateCcw className="w-5 h-5" />
                 </button>
               </div>

               <div className="markdown-body relative z-10 bg-slate-50/50 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner min-h-[300px]">
                  <ReactMarkdown>{cleanMathText(result.summary)}</ReactMarkdown>
               </div>

               <div className="mt-10 flex gap-4 relative z-10">
                  <button className="flex-1 bg-slate-900 text-white py-5 rounded-[2rem] font-bold flex items-center justify-center gap-3 hover:scale-102 transition-all shadow-xl shadow-slate-900/10 active:scale-98">
                    <GraduationCap className="w-6 h-6 text-brand-primary" />
                    Launch Master Quiz
                  </button>
                  <button className="px-8 bg-white border-2 border-slate-100 py-5 rounded-[2rem] font-bold flex items-center justify-center gap-3 hover:border-slate-200 transition-all active:scale-98">
                    <FileText className="w-6 h-6 text-slate-400" />
                    <span className="hidden md:inline">Save as PDF</span>
                  </button>
               </div>
            </div>
          </div>

          {/* Side Panels */}
          <div className="space-y-6">
            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm space-y-6">
               <h4 className="font-display font-bold text-xl px-2">Knowledge Sprites</h4>
               <div className="grid grid-cols-1 gap-3">
                 <AnalysisAddon icon={Lightbulb} label="Key Topics" desc="Main concepts found" color="text-yellow-500 bg-yellow-50" />
                 <AnalysisAddon icon={CheckCircle2} label="Study Guide" desc="Step-by-step notes" color="text-emerald-500 bg-emerald-50" />
                 <AnalysisAddon icon={Sparkles} label="Simplifier" desc="Explained for kids" color="text-rose-500 bg-rose-50" />
                 <AnalysisAddon icon={BookOpen} label="Flashcards" desc="12 terms identified" color="text-indigo-500 bg-indigo-50" />
               </div>
            </div>

            <div className="bg-brand-primary/5 rounded-[2.5rem] p-8 border border-brand-primary/10">
               <h4 className="font-bold text-brand-primary text-sm uppercase tracking-widest mb-4">Pro Tip</h4>
               <p className="text-slate-600 text-sm font-medium leading-relaxed">
                 Try uploading handwritten notes! Gemini can read them as well as typed text.
               </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function AnalysisAddon({ icon: Icon, label, desc, color }: { icon: any, label: string, desc: string, color: string }) {
  return (
    <button className="flex items-center gap-4 p-4 rounded-[1.5rem] bg-white border border-slate-50 shadow-sm hover:shadow-md hover:border-slate-100 transition-all group w-full text-left">
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all group-hover:scale-110", color)}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="font-bold text-slate-900 text-sm">{label}</p>
        <p className="text-[10px] text-slate-400 font-medium">{desc}</p>
      </div>
    </button>
  );
}
