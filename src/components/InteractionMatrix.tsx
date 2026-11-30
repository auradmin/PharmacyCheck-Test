import type { DrugInteraction, IdentifiedDrug, SeverityLevel } from "../types/pharmacology";

interface InteractionMatrixProps {
  drugs: IdentifiedDrug[];
  interactions: DrugInteraction[];
  onSelectInteraction: (interactionId: string) => void;
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function matchInteraction(
  drug1: IdentifiedDrug,
  drug2: IdentifiedDrug,
  interactions: DrugInteraction[]
): DrugInteraction | undefined {
  const candidates1 = [normalizeName(drug1.activeIngredient), normalizeName(drug1.inputName)];
  const candidates2 = [normalizeName(drug2.activeIngredient), normalizeName(drug2.inputName)];

  return interactions.find((inter) => {
    const a = normalizeName(inter.drugA);
    const b = normalizeName(inter.drugB);
    const matchForward =
      candidates1.some((c) => a.includes(c) || c.includes(a)) &&
      candidates2.some((c) => b.includes(c) || c.includes(b));
    const matchReverse =
      candidates2.some((c) => a.includes(c) || c.includes(a)) &&
      candidates1.some((c) => b.includes(c) || c.includes(b));
    return matchForward || matchReverse;
  });
}

function cellStyles(severity?: SeverityLevel) {
  if (severity === "Nghiêm trọng") {
    return "bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200";
  }
  if (severity === "Trung bình") {
    return "bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200";
  }
  if (severity === "Nhẹ") {
    return "bg-sky-100 text-sky-900 border-sky-300 hover:bg-sky-200";
  }
  return "bg-white text-slate-400 border-slate-200";
}

function cellSymbol(severity?: SeverityLevel) {
  if (severity === "Nghiêm trọng") return "✖";
  if (severity === "Trung bình") return "▲";
  if (severity === "Nhẹ") return "●";
  return "—";
}

export function InteractionMatrix({
  drugs,
  interactions,
  onSelectInteraction,
}: InteractionMatrixProps) {
  if (drugs.length < 2) {
    return null;
  }

  return (
    <section
      aria-labelledby="matrix-heading"
      className="border border-slate-200 bg-white rounded-xl shadow-xs overflow-hidden"
    >
      <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h3 id="matrix-heading" className="text-sm font-bold text-[#0B1F3A]">
            Ma trận tương tác cặp thuốc
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Nhấn vào ô có ký hiệu cảnh báo để xem chi tiết cơ chế giữa hai hoạt chất.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono font-medium">
          <span className="text-rose-700">✖ Nghiêm trọng</span>
          <span className="text-amber-800">▲ Trung bình</span>
          <span className="text-sky-800">● Nhẹ</span>
          <span className="text-slate-400">— Chưa ghi nhận</span>
        </div>
      </div>

      <div className="p-5 overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="p-2 text-left font-semibold text-slate-600 border-b border-slate-200 min-w-[140px]">
                Hoạt chất
              </th>
              {drugs.map((colDrug, colIdx) => (
                <th
                  key={`col-${colIdx}`}
                  className="p-2 text-center font-mono font-semibold text-[#0B1F3A] border-b border-slate-200 min-w-[96px]"
                >
                  <span className="block truncate max-w-[110px] mx-auto" title={colDrug.activeIngredient}>
                    {colDrug.activeIngredient}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {drugs.map((rowDrug, rowIdx) => (
              <tr key={`row-${rowIdx}`} className="border-b border-slate-100 last:border-b-0">
                <th className="p-2 text-left font-mono font-semibold text-[#0B1F3A] bg-slate-50/80">
                  <span className="block truncate max-w-[160px]" title={rowDrug.activeIngredient}>
                    {rowDrug.activeIngredient}
                  </span>
                </th>
                {drugs.map((colDrug, colIdx) => {
                  if (rowIdx === colIdx) {
                    return (
                      <td
                        key={`cell-${rowIdx}-${colIdx}`}
                        className="p-2 text-center bg-slate-100 text-slate-400 font-mono select-none"
                      >
                        ·
                      </td>
                    );
                  }

                  const matched = matchInteraction(rowDrug, colDrug, interactions);
                  const isInteractive = Boolean(matched);

                  return (
                    <td key={`cell-${rowIdx}-${colIdx}`} className="p-1.5 text-center">
                      {isInteractive && matched ? (
                        <button
                          type="button"
                          onClick={() => onSelectInteraction(matched.id)}
                          title={`${rowDrug.activeIngredient} × ${colDrug.activeIngredient}: ${matched.severity}`}
                          className={`w-full py-1.5 px-2 rounded-md border font-mono font-bold text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${cellStyles(
                            matched.severity
                          )}`}
                        >
                          {cellSymbol(matched.severity)}
                        </button>
                      ) : (
                        <span
                          className="inline-block w-full py-1.5 px-2 rounded-md border border-slate-100 bg-slate-50/60 text-slate-300 font-mono"
                          aria-label="Không ghi nhận tương tác"
                        >
                          —
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
