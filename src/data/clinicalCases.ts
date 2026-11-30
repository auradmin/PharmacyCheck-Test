import type { ClinicalCaseSample } from "../types/pharmacology";

export const CLINICAL_CASES: ClinicalCaseSample[] = [
  {
    id: "case-cardio-anticoag",
    title: "Tim mạch & Chống đông kép",
    specialty: "Tim mạch",
    patientSummary: "Bệnh nhân 68 tuổi, rung nhĩ kèm bệnh mạch vành và đau dạ dày.",
    drugsText: "Warfarin, Aspirin, Clopidogrel, Omeprazole",
    context: { elderly: true, renalImpairment: false, hepaticImpairment: false },
    learningFocus: "Ức chế CYP2C19 (Omeprazole – Clopidogrel) và hiệp đồng nguy cơ xuất huyết tiêu hóa.",
  },
  {
    id: "case-antibiotic-statin",
    title: "Nhiễm khuẩn hô hấp & Rối loạn lipid",
    specialty: "Truyền nhiễm · Nội tiết",
    patientSummary: "Bệnh nhân đang điều trị mỡ máu được kê thêm kháng sinh macrolid.",
    drugsText: "Simvastatin, Clarithromycin, Amlodipine, Metformin",
    context: { elderly: false, renalImpairment: false, hepaticImpairment: false },
    learningFocus: "Ức chế mạnh CYP3A4 bởi Clarithromycin làm tăng nồng độ Simvastatin gây tiêu cơ vân.",
  },
  {
    id: "case-cardio-renal",
    title: "Suy tim & Bảo vệ thận",
    specialty: "Tim mạch · Thận",
    patientSummary: "Bệnh nhân suy tim mạn kèm đau khớp gối dùng thêm NSAID tự mua.",
    drugsText: "Enalapril, Spironolactone, Ibuprofen, Furosemide",
    context: { elderly: true, renalImpairment: true, hepaticImpairment: false },
    learningFocus: "Phối hợp 'Triple Whammy' (ACEi + lợi tiểu + NSAID) gây suy thận cấp và tăng kali máu.",
  },
  {
    id: "case-neuro-gi",
    title: "Trầm cảm & Dự phòng huyết khối",
    specialty: "Tâm thần · Tiêu hóa",
    patientSummary: "Bệnh nhân điều trị trầm cảm kèm đau đầu nửa đầu và trào ngược dạ dày.",
    drugsText: "Fluoxetine, Tramadol, Ondansetron, Domperidone",
    context: { elderly: false, renalImpairment: false, hepaticImpairment: false },
    learningFocus: "Nguy cơ hội chứng Serotonin và kéo dài khoảng QT trên điện tâm đồ.",
  },
];

export const SEVERITY_GUIDE = [
  {
    level: "Nghiêm trọng" as const,
    code: "Mức độ 1 · Chống chỉ định / Tránh phối hợp",
    description:
      "Tương tác đe dọa tính mạng hoặc gây tổn thương cơ quan nặng (xuất huyết ồ ạt, xoắn đỉnh, tiêu cơ vân, hội chứng serotonin). Cần tránh phối hợp hoặc thay thế thuốc ngay.",
    examples: "Simvastatin + Clarithromycin · Warfarin + Aspirin + Clopidogrel",
  },
  {
    level: "Trung bình" as const,
    code: "Mức độ 2 · Thận trọng / Cần hiệu chỉnh liều",
    description:
      "Làm biến đổi đáng kể nồng độ thuốc hoặc đáp ứng lâm sàng. Có thể sử dụng nếu lợi ích vượt trội nguy cơ, nhưng bắt buộc theo dõi chỉ số sinh hóa và điều chỉnh liều hoặc giãn cách thời gian uống.",
    examples: "Levothyroxine + Calci carbonat · Ciprofloxacin + Sắt sulfat",
  },
  {
    level: "Nhẹ" as const,
    code: "Mức độ 3 · Ảnh hưởng hạn chế / Theo dõi thông thường",
    description:
      "Tương tác có cơ sở dược lý nhưng ít gây hậu quả lâm sàng nghiêm trọng ở đa số bệnh nhân. Thường không cần đổi thuốc, chỉ cần lưu ý triệu chứng nhẹ khi sử dụng.",
    examples: "Paracetamol + Caffeine · Omeprazole + Cyanocobalamin (dùng kéo dài)",
  },
];

export const CYP_PATHWAYS = [
  {
    pathway: "CYP3A4",
    substrates: "Simvastatin, Atorvastatin, Amlodipine, Tacrolimus",
    inhibitors: "Clarithromycin, Ketoconazole, Ritonavir, Nước bưởi chùm",
    inducers: "Rifampicin, Carbamazepine, Phenytoin",
  },
  {
    pathway: "CYP2C19",
    substrates: "Clopidogrel (tiền thuốc), Omeprazole, Diazepam",
    inhibitors: "Omeprazole, Esomeprazole, Fluoxetine, Fluvoxamine",
    inducers: "Rifampicin, St. John's Wort",
  },
  {
    pathway: "CYP2C9",
    substrates: "Warfarin (đồng phân S), Phenytoin, Losartan, Celecoxib",
    inhibitors: "Fluconazole, Amiodarone, Metronidazole",
    inducers: "Rifampicin, Carbamazepine",
  },
  {
    pathway: "P-gp (P-glycoprotein)",
    substrates: "Digoxin, Dabigatran, Rivaroxaban, Fexofenadine",
    inhibitors: "Amiodarone, Verapamil, Clarithromycin",
    inducers: "Rifampicin, Carbamazepine",
  },
];

export const MEDICAL_DISCLAIMER_TEXT =
  "Cảnh báo miễn trừ trách nhiệm y khoa: Kết quả phân tích từ AI chỉ phục vụ mục đích học tập, tham khảo chuyên môn cho sinh viên Dược và không thay thế cho chẩn đoán, kê đơn hay quyết định lâm sàng của bác sĩ và dược sĩ có chứng chỉ hành nghề. Luôn đối chiếu lại với Dược thư Quốc gia Việt Nam, tờ hướng dẫn sử dụng thuốc chính thức hoặc cơ sở dữ liệu tương tác thuốc chuẩn (như Lexicomp, Micromedex, Drugs.com) trước khi áp dụng trên bệnh nhân thực tế.";
