import { FormEvent, useState } from "react";
import { ArrowRight, Eraser, FlaskConical, Loader2, ShieldAlert } from "lucide-react";
import { InteractionResults } from "./components/InteractionResults";
import { SeverityIndicator } from "./components/SeverityIndicator";
import {
  CLINICAL_CASES,
  CYP_PATHWAYS,
  MEDICAL_DISCLAIMER_TEXT,
  SEVERITY_GUIDE,
} from "./data/clinicalCases";
import type { AnalysisResponse, ClinicalCaseSample, PatientContext } from "./types/pharmacology";

const QUICK_DRUG_SUGGESTIONS = [
  "Warfarin",
  "Aspirin",
  "Clopidogrel",
  "Omeprazole",
  "Simvastatin",
  "Clarithromycin",
  "Metformin",
  "Ibuprofen",
];

function countInputDrugs(text: string): number {
  return text
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0).length;
}

export default function App() {
  const [drugsInput, setDrugsInput] = useState<string>(
    "Warfarin, Aspirin, Clopidogrel, Omeprazole"
  );
  const [patientContext, setPatientContext] = useState<PatientContext>({
    elderly: false,
    renalImpairment: false,
    hepaticImpairment: false,
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const parsedCount = countInputDrugs(drugsInput);

  const runAnalysis = async (inputText: string, context: PatientContext) => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setErrorMsg("Vui lòng nhập danh sách các loại thuốc bệnh nhân đang dùng.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drugsInput: trimmed,
          patientContext: context,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMsg(
          typeof data?.error === "string"
            ? data.error
            : "Không thể hoàn tất phân tích tương tác thuốc. Vui lòng thử lại."
        );
        return;
      }

      setResult(data as AnalysisResponse);
    } catch {
      setErrorMsg("Lỗi kết nối tới máy chủ phân tích. Vui lòng kiểm tra mạng và thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runAnalysis(drugsInput, patientContext);
  };

  const handleReset = () => {
    setDrugsInput("");
    setPatientContext({
      elderly: false,
      renalImpairment: false,
      hepaticImpairment: false,
    });
    setResult(null);
    setErrorMsg(null);
    const inputEl = document.getElementById("drug-list-input");
    if (inputEl) {
      inputEl.focus();
    }
  };

  const handleAppendDrug = (drugName: string) => {
    const existing = drugsInput
      .split(/[,;\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (existing.some((item) => item.toLowerCase() === drugName.toLowerCase())) {
      return;
    }

    const updated = existing.length > 0 ? `${existing.join(", ")}, ${drugName}` : drugName;
    setDrugsInput(updated);
    setErrorMsg(null);
  };

  const handleLoadCase = (sample: ClinicalCaseSample, autoAnalyze: boolean) => {
    setDrugsInput(sample.drugsText);
    setPatientContext(sample.context);
    setErrorMsg(null);

    const workspaceEl = document.getElementById("tra-cuu");
    if (workspaceEl) {
      workspaceEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (autoAnalyze) {
      runAnalysis(sample.drugsText, sample.context);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-[#0B1F3A] border-b border-[#17335C] text-white sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#tra-cuu"
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
          >
            PharmCheck
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            <a
              href="#tra-cuu"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Tra cứu
            </a>
            <a
              href="#ca-lam-sang"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Ca lâm sàng
            </a>
            <a
              href="#phan-loai"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Thang phân loại
            </a>
            <a
              href="#co-che-cyp"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Hệ men CYP450
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
            >
              Tạo đơn mới
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Main Clinical Workspace */}
        <section id="tra-cuu" className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-8 pb-12">
          <div className="max-w-3xl mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#d42f52] text-balance">
              Trợ lý Tra cứu &amp; Cảnh báo Tương tác Thuốc
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Hỗ trợ sinh viên Dược kiểm tra tương tác thuốc, phân loại mức độ và cơ chế.
            </p>
          </div>

          {/* Asymmetric Split Console */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Control Column */}
            <aside className="lg:col-span-5 xl:col-span-4 space-y-5 lg:sticky lg:top-24">
              <form
                onSubmit={handleSubmit}
                className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden"
              >
                <div className="px-5 py-3.5 bg-[#0B1F3A] text-white flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="drug-list-input"
                    className="text-sm font-semibold text-white"
                  >
                    Danh sách thuốc bệnh nhân đang dùng
                  </label>
                  <span className="text-xs font-mono tabular-nums text-teal-300 font-semibold">
                    {parsedCount} thuốc
                  </span>
                </div>

                <div className="p-5 space-y-5">
                  <div>
                    <textarea
                      id="drug-list-input"
                      rows={5}
                      value={drugsInput}
                      onChange={(e) => {
                        setDrugsInput(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      onKeyDown={(e) => {
                        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                          e.preventDefault();
                          runAnalysis(drugsInput, patientContext);
                        }
                      }}
                      placeholder="Nhập tên hoạt chất hoặc biệt dược, ngăn cách bằng dấu phẩy hoặc xuống dòng.&#10;Ví dụ: Warfarin, Aspirin, Clopidogrel, Omeprazole"
                      className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 resize-y font-sans leading-relaxed"
                    />

                    <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>Ngăn cách bằng dấu phẩy, chấm phẩy hoặc xuống dòng</span>
                      {drugsInput.trim().length > 0 && (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="inline-flex items-center gap-1 text-slate-600 hover:text-rose-700 font-medium cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Xóa</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Quick Add Common Medications */}
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-700 mb-2">
                      Thêm nhanh hoạt chất thường gặp:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_DRUG_SUGGESTIONS.map((drug) => (
                        <button
                          key={drug}
                          type="button"
                          onClick={() => handleAppendDrug(drug)}
                          className="px-2.5 py-1 text-xs font-mono font-medium text-teal-900 bg-teal-50/80 hover:bg-teal-100 rounded-md border border-teal-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          + {drug}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Patient Risk Modifiers */}
                  <fieldset className="pt-3 border-t border-slate-100 space-y-2.5">
                    <legend className="text-xs font-semibold text-slate-700">
                      Yếu tố nguy cơ trên bệnh nhân (tùy chọn)
                    </legend>
                    <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={patientContext.elderly}
                        onChange={(e) =>
                          setPatientContext((prev) => ({ ...prev, elderly: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                      />
                      <span>Người cao tuổi (≥ 65 tuổi)</span>
                    </label>
                    <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={patientContext.renalImpairment}
                        onChange={(e) =>
                          setPatientContext((prev) => ({
                            ...prev,
                            renalImpairment: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                      />
                      <span>Suy giảm chức năng thận (eGFR &lt; 60)</span>
                    </label>
                    <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={patientContext.hepaticImpairment}
                        onChange={(e) =>
                          setPatientContext((prev) => ({
                            ...prev,
                            hepaticImpairment: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                      />
                      <span>Suy giảm chức năng gan</span>
                    </label>
                  </fieldset>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="border border-rose-300 bg-rose-50 text-rose-800 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full min-h-[44px] py-2.5 px-5 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white text-sm font-semibold rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Đang phân tích đơn thuốc...</span>
                        </>
                      ) : (
                        <>
                          <FlaskConical className="h-4 w-4" aria-hidden="true" />
                          <span>Phân tích</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </aside>

            {/* Right Results Viewport */}
            <div className="lg:col-span-7 xl:col-span-8">
              {isLoading ? (
                <div
                  aria-live="polite"
                  className="bg-white border border-slate-200 rounded-xl shadow-xs p-6 space-y-5"
                >
                  <div className="flex items-center gap-3">
                    <Loader2 className="h-5 w-5 text-teal-600 animate-spin shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-[#0B1F3A]">
                        Dược sĩ lâm sàng AI đang phân tích đơn thuốc
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Đang chuẩn hóa hoạt chất, đối chiếu chuyển hóa CYP450 và phân loại mức độ nguy cơ...
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    {[1, 2, 3, 4].map((slot) => (
                      <div
                        key={slot}
                        className="h-16 rounded-lg border border-slate-200 bg-slate-100/70 animate-pulse"
                      />
                    ))}
                  </div>
                  <div className="space-y-3">
                    <div className="h-28 rounded-lg border border-slate-200 bg-slate-100/70 animate-pulse" />
                    <div className="h-28 rounded-lg border border-slate-200 bg-slate-100/70 animate-pulse" />
                  </div>
                </div>
              ) : result ? (
                <InteractionResults result={result} />
              ) : (
                <div className="space-y-5">
                  <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                    <div className="px-6 py-4 bg-[#0B1F3A] text-white">
                      <h2 className="text-base font-bold text-white">
                        Sẵn sàng rà soát tương tác thuốc lâm sàng
                      </h2>
                      <p className="text-sm text-slate-200 mt-1 leading-relaxed">
                        Danh sách thuốc mẫu đã được điền sẵn ở cột bên trái. Nhấn nút{" "}
                        <span className="font-bold text-teal-300">Phân tích</span> để xem đánh giá chi tiết từng cặp tương tác.
                      </p>
                    </div>

                    <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {SEVERITY_GUIDE.map((item) => {
                        const boxClass =
                          item.level === "Nghiêm trọng"
                            ? "bg-rose-50/70 border-rose-200"
                            : item.level === "Trung bình"
                            ? "bg-amber-50/70 border-amber-200"
                            : "bg-sky-50/70 border-sky-200";

                        return (
                          <div
                            key={item.level}
                            className={`rounded-lg border p-4 space-y-1.5 ${boxClass}`}
                          >
                            <SeverityIndicator severity={item.level} size="sm" />
                            <p className="text-xs font-medium text-slate-600">{item.code}</p>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Interactive Sample Vignettes */}
                  <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5">
                    <div className="flex items-baseline justify-between gap-4 mb-3">
                      <h3 className="text-sm font-bold text-[#0B1F3A]">
                        Thực hành nhanh với ca lâm sàng mẫu
                      </h3>
                      <a
                        href="#ca-lam-sang"
                        className="text-xs font-semibold text-teal-700 hover:underline whitespace-nowrap"
                      >
                        Xem tất cả ca mẫu
                      </a>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {CLINICAL_CASES.slice(0, 2).map((sample) => (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => handleLoadCase(sample, true)}
                          className="text-left border border-slate-200 hover:border-teal-600 bg-slate-50/70 hover:bg-teal-50/40 rounded-lg p-4 transition-colors cursor-pointer group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-teal-800">{sample.specialty}</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-slate-400 group-hover:text-teal-700 transition-colors"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="text-sm font-bold text-[#0B1F3A] mt-1">
                            {sample.title}
                          </p>
                          <p className="text-xs font-mono text-slate-700 mt-1.5 truncate">
                            {sample.drugsText}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <aside
                    aria-label="Miễn trừ trách nhiệm y khoa"
                    className="border border-amber-300 bg-amber-50/70 rounded-xl p-4 flex items-start gap-3"
                  >
                    <ShieldAlert className="h-4 w-4 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-xs text-slate-800 leading-relaxed">
                      {MEDICAL_DISCLAIMER_TEXT}
                    </p>
                  </aside>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Clinical Cases Section */}
        <section
          id="ca-lam-sang"
          className="border-t border-slate-200 bg-[#EBF1F7] py-12"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-6">
              <h2 className="text-xl font-bold text-[#0B1F3A] text-balance">
                Ngân hàng ca lâm sàng thực hành cho sinh viên Dược
              </h2>
              <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">
                Các phối hợp thuốc kinh điển thường gặp trong học phần Dược lý và Dược lâm sàng. Chọn một ca để nạp đơn thuốc và chạy phân tích trực tiếp.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CLINICAL_CASES.map((sample) => (
                <article
                  key={sample.id}
                  className="border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 bg-white shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-teal-800 font-medium">
                      <span>{sample.specialty}</span>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span className="text-slate-600 font-normal">
                        {sample.context.elderly ? "Cao tuổi" : "Người trưởng thành"}
                        {sample.context.renalImpairment ? " · Suy thận" : ""}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#0B1F3A]">{sample.title}</h3>
                    <p className="text-sm text-slate-600">{sample.patientSummary}</p>
                    <p className="text-xs font-mono font-medium text-[#0B1F3A] bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      {sample.drugsText}
                    </p>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      <span className="font-bold text-slate-900">Trọng tâm: </span>
                      {sample.learningFocus}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => handleLoadCase(sample, true)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                    >
                      Nạp &amp; Phân tích ngay
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLoadCase(sample, false)}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-[#0B1F3A] border border-slate-300 bg-white hover:bg-slate-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Đưa vào ô nhập
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Severity Taxonomy Section */}
        <section id="phan-loai" className="border-t border-slate-200 bg-white py-12">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-6">
              <h2 className="text-xl font-bold text-[#0B1F3A] text-balance">
                Thang phân loại mức độ nghiêm trọng tương tác thuốc
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Chuẩn phân tầng 3 mức giúp sinh viên Dược nhanh chóng xác định thứ tự ưu tiên khi rà soát đơn thuốc ngoại trú và nội trú.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {SEVERITY_GUIDE.map((item) => {
                const surfaceStyle =
                  item.level === "Nghiêm trọng"
                    ? "bg-rose-50/70 border-rose-200"
                    : item.level === "Trung bình"
                    ? "bg-amber-50/70 border-amber-200"
                    : "bg-sky-50/70 border-sky-200";

                return (
                  <div
                    key={item.level}
                    className={`border rounded-xl p-5 space-y-3 ${surfaceStyle}`}
                  >
                    <SeverityIndicator severity={item.level} size="md" />
                    <p className="text-xs font-semibold text-slate-600">{item.code}</p>
                    <p className="text-sm text-slate-800 leading-relaxed">{item.description}</p>
                    <div className="pt-2 border-t border-slate-200/70">
                      <p className="text-xs font-semibold text-slate-600 mb-1">Ví dụ kinh điển</p>
                      <p className="text-xs font-mono font-medium text-[#0B1F3A]">{item.examples}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CYP450 & P-gp Reference Table */}
        <section id="co-che-cyp" className="border-t border-slate-200 bg-[#F4F7FB] py-12">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-6">
              <h2 className="text-xl font-bold text-[#0B1F3A] text-balance">
                Bảng tra nhanh hệ men CYP450 &amp; Chất vận chuyển P-gp
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Phần lớn tương tác dược động học ở pha chuyển hóa và hấp thu liên quan trực tiếp đến các isoenzym CYP và bơm đẩy P-glycoprotein.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#0B1F3A] text-white text-xs">
                      <th className="py-3.5 px-4 font-semibold">Con đường</th>
                      <th className="py-3.5 px-4 font-semibold">Cơ chất (Substrates)</th>
                      <th className="py-3.5 px-4 font-semibold">Chất ức chế (Inhibitors)</th>
                      <th className="py-3.5 px-4 font-semibold">Chất cảm ứng (Inducers)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {CYP_PATHWAYS.map((row) => (
                      <tr key={row.pathway} className="even:bg-slate-50/70 hover:bg-teal-50/40">
                        <td className="py-3.5 px-4 font-mono font-bold text-teal-800 whitespace-nowrap">
                          {row.pathway}
                        </td>
                        <td className="py-3.5 px-4 text-slate-800">{row.substrates}</td>
                        <td className="py-3.5 px-4 text-slate-800">{row.inhibitors}</td>
                        <td className="py-3.5 px-4 text-slate-800">{row.inducers}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#17335C] bg-[#0B1F3A] text-slate-300 py-6">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <p className="font-medium text-white">
            PharmCheck · Tài liệu học tập Dược lâm sàng dành cho sinh viên ngành Dược.
          </p>
          <p>Chỉ dùng cho mục đích tham khảo học thuật, không thay thế quyết định điều trị y khoa.</p>
        </div>
      </footer>
    </div>
  );
}
