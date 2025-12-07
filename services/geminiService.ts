
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DatasetAnalysis, AIAnalysisResult } from "../types";

const SYSTEM_INSTRUCTION = `
أنت محلل بيانات خبير ومستشار استراتيجي.
يتم تزويدك ببيانات من ملف Excel قد يحتوي على أوراق عمل (Sheets) متعددة.
مهمتك:
1. فهم بنية كل ورقة عمل.
2. اكتشاف العلاقات المحتملة بين الأوراق (مثلاً: ورقة "الموظفين" قد ترتبط بورقة "الرواتب").
3. تقديم تحليل شامل، وتوقعات، وتوصيات.
يجب أن يكون ردك باللغة العربية، احترافيًا، ودقيقاً.
استخدم "التفكير العميق" لربط النقاط بين البيانات المختلفة، سواء كانت رقمية أو نصية (فئوية).
`;

export const analyzeDatasetWithGemini = async (dataset: DatasetAnalysis): Promise<AIAnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Construct a prompt context covering all sheets
  let sheetsContext = "";

  dataset.sheets.forEach((sheet, index) => {
    const numericColumns = sheet.columnSummaries.filter(c => c.type === 'number');
    const catColumns = sheet.columnSummaries.filter(c => c.type === 'string');
    const sampleData = sheet.data.slice(0, 3); // Small sample to save tokens

    sheetsContext += `
    --- ورقة عمل ${index + 1}: "${sheet.sheetName}" ---
    - عدد السجلات: ${sheet.rowCount}
    - الأعمدة: ${sheet.columns.join(', ')}
    
    [إحصائيات رقمية]:
    ${numericColumns.map(c => `  * ${c.name}: المتوسط=${c.average?.toFixed(2)}, المجموع=${c.sum?.toFixed(2)}, الوسيط=${c.median?.toFixed(2)}, الانحراف=${c.stdDev?.toFixed(2)}`).join('\n')}
    
    [أعمدة نصية (تصنيفية)]:
    ${catColumns.map(c => `  * ${c.name}: قيم فريدة=${c.uniqueCount}, الأكثر تكراراً="${c.mostFrequent}" (عدد=${c.frequencies?.[0]?.count})`).join('\n')}
    
    [عينة بيانات]:
    ${JSON.stringify(sampleData)}
    -------------------------------------------
    `;
  });

  const prompt = `
  قم بتحليل ملف Excel التالي: "${dataset.fileName}"
  إجمالي السجلات في الملف: ${dataset.totalRows}
  
  تفاصيل الأوراق (Sheets):
  ${sheetsContext}
  
  المطلوب:
  1. ملخص تنفيذي يشرح محتوى الملف والعلاقة بين الأوراق (إن وجدت).
  2. رؤى تحليلية (Insights) تعتمد على الأرقام والأنماط النصية (مثل الفئات الأكثر شيوعاً).
  3. توصيات عملية لتحسين الأداء أو معالجة المشاكل الظاهرة في البيانات.
  4. توقعات مستقبلية مبنية على البيانات التاريخية الموجودة.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      summary: { type: Type.STRING, description: "ملخص شامل للملف والعلاقات بين الأوراق." },
      insights: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING },
        description: "رؤى تحليلية عميقة." 
      },
      recommendations: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "توصيات عملية."
      },
      predictions: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "توقعات مستقبلية."
      }
    },
    required: ["summary", "insights", "recommendations", "predictions"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: schema,
        thinkingConfig: {
          thinkingBudget: 32768
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AIAnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("فشل في تحليل البيانات بواسطة الذكاء الاصطناعي.");
  }
};
