import { useState } from "react";
import { BookOpen, ShieldAlert, Stethoscope } from "lucide-react";
import type { AnalysisResponse, SeverityLevel } from "../types/pharmacology";
import { MEDICAL_DISCLAIMER_TEXT } from "../data/clinicalCases";
import { InteractionMatrix } from "./InteractionMatrix";
import { SeverityIndicator } from "./SeverityIndicator";

interface InteractionResultsProps {
  result: AnalysisResponse;
}

type FilterOption = "Tất cả" | SeverityLevel;

export function InteractionResults({ result }: InteractionResultsProps) {
  const [severityFilter, setSeverityFilter] = useState<FilterOption>("Tất cả");
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  const filteredInteractions =
    severityFilter === "Tất cả"
      ? result.interactions
      : result.interactions.filter((item) => item.severity === severityFilter);

  const handleSelectInteraction = (interactionId: string) => {
    setSeverityFilter("Tất cả");
    setHighlightedId(interactionId);
    const el = document.getElementById(`interaction-${interactionId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const filterTabs: { label: FilterOption; count: number }[] = [
    { label: "Tất cả", count: result.summary.totalInteractions },
    { label: "Nghiêm trọng", count: result.summary.severeCount },
    { label: "Trung bình", count: result.summary.moderateCount },
    { label: "Nhẹ", count: result.summary.mildCount },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Summary Metrics Strip */}
      <section
        aria-labelledby="summary-heading"
        className="border border-slate-200 bg-white rounded-xl shadow-xs overflow-hidden"
      >
        <div className="px-5 py-4 bg-[#0B1F3A] text-white flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="summary-heading" className="text-base font-bold text-white">
              Báo cáo rà soát tương tác thuốc
            </h2>
            <p className="text-sm text-slate-200 mt-1 leading-relaxed">
              {result.summary.clinicalOverview}
            </p>
          </div>
          <div className="shrink-0 bg-white px-3 py-1.5 rounded-lg">
            <SeverityIndicator severity={result.summary.highestSeverity} size="md" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="p-4 bg-teal-50/50">
            <p className="text-xs font-medium text-teal-900">Số thuốc phân tích</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A]">
              {result.summary.totalDrugs}
            </p>
          </div>
          <div className="p-4 bg-white">
            <p className="text-xs font-medium text-slate-600">Tổng cặp tương tác</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A]">
              {result.summary.totalInteractions}
            </p>
          </div>
          <div className="p-4 bg-rose-50/70">
            <p className="text-xs font-semibold text-rose-800">Mức Nghiêm trọng</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-rose-700">
              {result.summary.severeCount}
            </p>
          </div>
          <div className="p-4 bg-amber-50/60">
            <p className="text-xs font-semibold text-amber-900">Trung bình &amp; Nhẹ</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-amber-900">
              {result.summary.moderateCount}
              <span className="text-sm font-medium text-slate-600 ml-1.5">
                TB / {result.summary.mildCount} Nhẹ
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Identified Active Ingredients */}
      {result.identifiedDrugs.length > 0 && (
        <section
          aria-labelledby="drugs-heading"
          className="border border-slate-200 bg-white rounded-xl shadow-xs overflow-hidden"
        >
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200">
            <h3 id="drugs-heading" className="text-sm font-bold text-[#0B1F3A]">
              Hoạt chất đã nhận diện &amp; phân nhóm dược lý
            </h3>
          </div>
          <div className="p-5 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-4 font-semibold">Tên nhập vào</th>
                  <th className="py-2 pr-4 font-semibold">Hoạt chất chuẩn (INN)</th>
                  <th className="py-2 font-semibold">Nhóm dược lý</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.identifiedDrugs.map((drug, idx) => (
                  <tr key={`${drug.activeIngredient}-${idx}`} className="hover:bg-slate-50/70">
                    <td className="py-2.5 pr-4 text-slate-600">{drug.inputName}</td>
                    <td className="py-2.5 pr-4 font-mono font-semibold text-teal-800">
                      {drug.activeIngredient}
                    </td>
                    <td className="py-2.5 text-slate-800">{drug.drugClass}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 3. Pairwise Matrix */}
      <InteractionMatrix
        drugs={result.identifiedDrugs}
        interactions={result.interactions}
        onSelectInteraction={handleSelectInteraction}
      />

      {/* 4. Detailed Interactions List */}
      <section aria-labelledby="interactions-list-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="interactions-list-heading" className="text-base font-bold text-[#0B1F3A]">
            Chi tiết tương tác &amp; Cơ chế dược lý
          </h3>

          {result.interactions.length > 0 && (
            <div
              role="tablist"
              aria-label="Lọc theo mức độ nghiêm trọng"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg border border-slate-200"
            >
              {filterTabs.map((tab) => {
                const isActive = severityFilter === tab.label;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSeverityFilter(tab.label)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${
                      isActive
                        ? "bg-teal-700 text-white shadow-xs"
                        : "text-slate-700 hover:text-slate-900 hover:bg-white/60"
                    }`}
                  >
                    {tab.label}{" "}
                    <span
                      className={`font-mono tabular-nums ml-1 ${
                        isActive ? "text-teal-100" : "text-slate-500"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {result.interactions.length === 0 ? (
          <div className="border border-emerald-300 bg-emerald-50/70 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <SeverityIndicator severity="Không phát hiện" size="md" />
            </div>
            <p className="text-sm text-slate-800 mt-2 leading-relaxed">
              Chưa ghi nhận tương tác thuốc – thuốc đáng kể về mặt lâm sàng giữa các hoạt chất trong đơn thuốc này. Tuy nhiên, sinh viên vẫn cần lưu ý liều dùng, chức năng gan/thận và tương tác thuốc – thức ăn khi tư vấn người bệnh.
            </p>
          </div>
        ) : filteredInteractions.length === 0 ? (
          <div className="border border-slate-200 bg-white rounded-xl p-6 text-sm text-slate-600">
            Không có cặp tương tác nào thuộc mức độ “{severityFilter}” trong đơn thuốc này.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInteractions.map((interaction, idx) => {
              const isHighlighted = highlightedId === interaction.id;
              const cardBorder =
                interaction.severity === "Nghiêm trọng"
                  ? "border-rose-300"
                  : interaction.severity === "Trung bình"
                  ? "border-amber-300"
                  : "border-sky-300";

              const cardHeaderBg =
                interaction.severity === "Nghiêm trọng"
                  ? "bg-rose-50/90 border-b border-rose-200"
                  : interaction.severity === "Trung bình"
                  ? "bg-amber-50/90 border-b border-amber-200"
                  : "bg-sky-50/90 border-b border-sky-200";

              return (
                <article
                  key={interaction.id || `${interaction.drugA}-${interaction.drugB}-${idx}`}
                  id={`interaction-${interaction.id}`}
                  className={`border rounded-xl bg-white shadow-xs overflow-hidden transition-colors ${cardBorder} ${
                    isHighlighted ? "ring-2 ring-teal-600 ring-offset-2" : ""
                  }`}
                >
                  <div className={`px-5 py-3.5 flex flex-wrap items-start justify-between gap-3 ${cardHeaderBg}`}>
                    <div>
                      <h4 className="text-base font-bold text-[#0B1F3A]">
                        {interaction.drugA}{" "}
                        <span className="text-slate-400 font-normal mx-1">×</span>{" "}
                        {interaction.drugB}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1">
                        <span className="font-medium">{interaction.interactionType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold text-slate-800">
                          {interaction.keyMechanismTarget}
                        </span>
                      </div>
                    </div>
                    <SeverityIndicator severity={interaction.severity} size="md" />
                  </div>

                  <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <p className="text-xs font-bold text-slate-500 mb-1.5">Cơ chế tương tác</p>
                      <p className="text-sm text-slate-800 leading-relaxed">{interaction.mechanism}</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-500 mb-1.5">Hậu quả lâm sàng</p>
                      <p className="text-sm text-slate-800 leading-relaxed">
                        {interaction.clinicalConsequence}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-teal-800 mb-1.5">
                        Khuyến nghị xử trí &amp; theo dõi
                      </p>
                      <p className="text-sm text-slate-800 leading-relaxed">{interaction.management}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. Clinical Pearl for Pharmacy Students */}
      <section
        aria-labelledby="pearl-heading"
        className="border border-teal-200 bg-teal-50/70 rounded-xl p-5"
      >
        <div className="flex items-start gap-3">
          <BookOpen className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 id="pearl-heading" className="text-sm font-bold text-teal-950">
              Điểm nhấn Dược lâm sàng cho sinh viên
            </h3>
            <p className="text-sm text-teal-900 mt-1 leading-relaxed">{result.studentPearl}</p>
          </div>
        </div>
      </section>

      {/* 6. Mandatory Medical Disclaimer at the End of Results */}
      <aside
        aria-label="Cảnh báo miễn trừ trách nhiệm y khoa"
        className="border border-amber-300 bg-amber-50/70 rounded-xl p-5"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-amber-800" aria-hidden="true" />
              <span>Miễn trừ trách nhiệm y khoa</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
              {result.disclaimer || MEDICAL_DISCLAIMER_TEXT}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
