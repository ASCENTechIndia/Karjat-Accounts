// const fs = require("fs");
// const path = require("path");
// const puppeteer = require("puppeteer");
// const Handlebars = require("handlebars");

// const imageToBase64 = (imgPath) => {
//   try {
//     if (!imgPath) return "";
//     if (imgPath.startsWith("data:image")) return imgPath;

//     const file = fs.readFileSync(imgPath);
//     const ext = path.extname(imgPath).replace(".", "");
//     return `data:image/${ext};base64,${file.toString("base64")}`;
//   } catch {
//     return "";
//   }
// };

// const formatDate = (date) => {
//   if (!date) return "";

//   return new Date(date).toLocaleDateString("en-GB");
// };

// // =====================================================
// // AMOUNT FORMAT
// // =====================================================

// const formatAmount = (num) =>
//   Number(num || 0).toLocaleString("en-IN", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   });

// // =====================================================
// // FORM63 PDF
// // =====================================================

// const Form63PDFHelper = async ({
//   reportData,
//   corporationName,
//   corporationLogo,
// }) => {
//   try {
//     if (!reportData || reportData.length === 0) {
//       throw new Error("No data found");
//     }

//     const templatePath = path.resolve(__dirname, "../../templates/Form63.html");

//     const templateHtml = fs.readFileSync(templatePath, "utf8");

//     const template = Handlebars.compile(templateHtml);

//     const row = reportData[0];

//     const logo = imageToBase64(corporationLogo);

//     let grandTotal = 0;
//     let totalDeduction = 0;
//     let netTotal = 0;

//     const items = reportData.map((item) => {
//       grandTotal += Number(item.EXPENDITUREAMOUNT || 0);

//       totalDeduction += Number(item.DEDUCTIONAMOUNT || 0);

//       netTotal += Number(item.TOTAL || 0);

//       return {
//         name: item.EXPENDITUREHEAD,
//         code: item.EXPENDITURECODE,
//         total: formatAmount(item.EXPENDITUREAMOUNT),

//         net: formatAmount(item.TOTAL),

//         deductions: `
//           <table class="deduction-table">
//               <tr>
//                   <td>${item.DEDUCTIONHEADDESCRIPTION || ""}</td>
//                   <td>${formatAmount(item.DEDUCTIONAMOUNT)}</td>
//               </tr>
//           </table>
//         `,
//       };
//     });

//     const html = template({
//       corporationName,

//       logo,

//       voucherNo: row.REFNO,
//       systemBillNo: row.BILLNO,
//       date: formatDate(row.BILLDATE),

//       partyName: row.PARTYNAME,

//       narration: row.EXPREMARK,

//       pan: row.PANCARD,

//       gstin: "",

//       items,

//       grandTotal: formatAmount(grandTotal),

//       totalDeduction: formatAmount(totalDeduction),

//       netTotal: formatAmount(netTotal),

//       amountInWords: "",
//     });

//     const chromePath = path.resolve(
//       __dirname,
//       "../../../node_modules/puppeteer/.cache/puppeteer/chrome/win64-135.0.7049.84/chrome-win64/chrome.exe",
//     );

//     const launchOptions = {
//       headless: true,
//       args: ["--no-sandbox", "--disable-setuid-sandbox"],
//     };

//     if (fs.existsSync(chromePath)) {
//       launchOptions.executablePath = chromePath;
//     }

//     const browser = await puppeteer.launch(launchOptions);

//     const page = await browser.newPage();

//     await page.setContent(html, {
//       waitUntil: "networkidle0",
//       timeout: 0,
//     });

//     const pdfBuffer = await page.pdf({
//       format: "A4",
//       printBackground: true,
//     });

//     await browser.close();

//     const outputDir = path.resolve(__dirname, "../../../public/pdf");

//     if (!fs.existsSync(outputDir)) {
//       fs.mkdirSync(outputDir, {
//         recursive: true,
//       });
//     }

//     const fileName = `Form63_${Date.now()}.pdf`;

//     const filePath = path.join(outputDir, fileName);

//     fs.writeFileSync(filePath, pdfBuffer);

//     return {
//       fileName,
//       filePath,
//     };
//   } catch (error) {
//     throw error;
//   }
// };

// module.exports = {
//   Form63PDFHelper,
// };




const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");
const Handlebars = require("handlebars");

const imageToBase64 = (imgPath) => {
  try {
    if (!imgPath) return "";
    if (imgPath.startsWith("data:image")) return imgPath;

    const file = fs.readFileSync(imgPath);
    const ext = path.extname(imgPath).replace(".", "");

    return `data:image/${ext};base64,${file.toString("base64")}`;
  } catch {
    return "";
  }
};

const numberToMarathiWords = (num) => {
  const units = [
    "",
    "एक",
    "दोन",
    "तीन",
    "चार",
    "पाच",
    "सहा",
    "सात",
    "आठ",
    "नऊ",
    "दहा",
    "अकरा",
    "बारा",
    "तेरा",
    "चौदा",
    "पंधरा",
    "सोळा",
    "सतरा",
    "अठरा",
    "एकोणीस",
    "वीस",
    "एकवीस",
    "बावीस",
    "तेवीस",
    "चोवीस",
    "पंचवीस",
    "सव्वीस",
    "सत्तावीस",
    "अठ्ठावीस",
    "एकोणतीस",
    "तीस",
    "एकतीस",
    "बत्तीस",
    "तेहेतीस",
    "चौतीस",
    "पस्तीस",
    "छत्तीस",
    "सदतीस",
    "अडतीस",
    "एकोणचाळीस",
    "चाळीस",
    "एकेचाळीस",
    "बेचाळीस",
    "त्रेचाळीस",
    "चव्वेचाळीस",
    "पंचेचाळीस",
    "सेहेचाळीस",
    "सत्तेचाळीस",
    "अठ्ठेचाळीस",
    "एकोणपन्नास",
    "पन्नास",
    "एकावन्न",
    "बावन्न",
    "त्रेपन्न",
    "चोपन्न",
    "पंचावन्न",
    "छप्पन्न",
    "सत्तावन्न",
    "अठ्ठावन्न",
    "एकोणसाठ",
    "साठ",
    "एकसष्ट",
    "बासष्ट",
    "त्रेसष्ट",
    "चौसष्ट",
    "पासष्ट",
    "सहासष्ट",
    "सत्तेसष्ट",
    "अडुसष्ट",
    "एकोणसत्तर",
    "सत्तर",
    "एकाहत्तर",
    "बहात्तर",
    "त्र्याहत्तर",
    "चौर्‍याहत्तर",
    "पंच्याहत्तर",
    "शहात्तर",
    "सत्त्याहत्तर",
    "अठ्ठ्याहत्तर",
    "एकोणऐंशी",
    "ऐंशी",
    "एक्याऐंशी",
    "ब्याऐंशी",
    "त्र्याऐंशी",
    "चौर्‍याऐंशी",
    "पंच्याऐंशी",
    "शहाऐंशी",
    "सत्त्याऐंशी",
    "अठ्ठ्याऐंशी",
    "एकोणनव्वद",
    "नव्वद",
    "एक्याण्णव",
    "ब्याण्णव",
    "त्र्याण्णव",
    "चौर्‍याण्णव",
    "पंच्याण्णव",
    "शहाण्णव",
    "सत्त्याण्णव",
    "अठ्ठ्याण्णव",
    "नव्व्याण्णव",
    "शंभर",
  ];
  const getWords = (n) => {
    if (n === 0) return "";
    if (n <= 100) return units[n];

    if (n < 1000) {
      return units[Math.floor(n / 100)] + "शे " + getWords(n % 100);
    }

    if (n < 100000) {
      return getWords(Math.floor(n / 1000)) + " हजार " + getWords(n % 1000);
    }

    if (n < 10000000) {
      return getWords(Math.floor(n / 100000)) + " लाख " + getWords(n % 100000);
    }

    return getWords(Math.floor(n / 10000000)) + " कोटी " + getWords(n % 10000000);
  };

  if (!num || num === 0) return "शून्य रुपये";

  return getWords(Math.floor(num)).trim() + " रुपये";

  if (!num || num === 0) return "शून्य रुपये";

  return getWords(Math.floor(num)).trim() + " रुपये";
};

const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB");
};

const formatAmount = (num) =>
  Number(num || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// =====================================================
// FORM 63 PDF
// =====================================================

const Form63PDFHelper = async ({
  reportData,
  corporationName,
  corporationLogo,
}) => {
  try {
    if (!reportData || reportData.length === 0) {
      throw new Error("No data found");
    }

    const templatePath = path.resolve(
      __dirname,
      "../../templates/Form63.html"
    );

    const templateHtml = fs.readFileSync(templatePath, "utf8");
    const template = Handlebars.compile(templateHtml);

    const row = reportData[0];
    const logo = imageToBase64(corporationLogo);

    // =====================================================
    // GROUP EXPENDITURE DATA
    // =====================================================

    const expenditureMap = new Map();

    reportData.forEach((item) => {
      const key = JSON.stringify([
        item.EXPENDITUREHEAD,
        item.EXPENDITURECODE,
      ]);

      if (!expenditureMap.has(key)) {
        expenditureMap.set(key, {
          name: item.EXPENDITUREHEAD || "",
          code: item.EXPENDITURECODE || "",
          grossAmount: Number(item.EXPENDITUREAMOUNT || 0),
          deductions: [],
        });
      }

      const expenditure = expenditureMap.get(key);

      // Add every deduction record
      if (
        item.DEDUCTIONHEADCODE ||
        item.DEDUCTIONHEADDESCRIPTION ||
        Number(item.DEDUCTIONAMOUNT || 0) !== 0
      ) {
        expenditure.deductions.push({
          code: item.DEDUCTIONHEADCODE || "",
          description: item.DEDUCTIONHEADDESCRIPTION || "",
          amount: Number(item.DEDUCTIONAMOUNT || 0),
        });
      }
    });

    // =====================================================
    // CALCULATE TOTALS AND PREPARE TEMPLATE DATA
    // =====================================================

    let grandTotal = 0;
    let totalDeduction = 0;

    const items = Array.from(expenditureMap.values()).map(
      (item) => {

        const deductionTotal = item.deductions.reduce(
          (sum, deduction) => sum + deduction.amount,
          0
        );

        grandTotal += item.grossAmount;
        totalDeduction += deductionTotal;

        return {
          name: item.name,
          code: item.code,

          total: formatAmount(item.grossAmount),

          net: formatAmount(
            item.grossAmount - deductionTotal
          ),

          deductions: item.deductions.map((deduction) => ({
            code: deduction.code,
            description: deduction.description,
            amount: formatAmount(deduction.amount),
          })),
        };
      }
    );

    const netTotal = grandTotal - totalDeduction;

    // =====================================================
    // HANDLEBARS DATA
    // =====================================================

    const html = template({
      corporationName,
      logo,

      voucherNo: row.REFNO,
      systemBillNo: row.BILLNO,
      date: formatDate(row.BILLDATE),

      partyName: row.PARTYNAME,
      narration: row.EXPREMARK,
      pan: row.PANCARD,

      gstin: row.GSTNO,
      remark: row.EXPREMARK,

      items,

      grandTotal: formatAmount(grandTotal),
      totalDeduction: formatAmount(totalDeduction),
      netTotal: formatAmount(netTotal),

      amountInWords: numberToMarathiWords(netTotal),
    });

    // =====================================================
    // GENERATE PDF
    // =====================================================

    const chromePath = path.resolve(
      __dirname,
      "../../../node_modules/puppeteer/.cache/puppeteer/chrome/win64-135.0.7049.84/chrome-win64/chrome.exe"
    );

    const launchOptions = {
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    };

    if (fs.existsSync(chromePath)) {
      launchOptions.executablePath = chromePath;
    }

    const browser = await puppeteer.launch(launchOptions);

    try {
      const page = await browser.newPage();

      await page.setContent(html, {
        waitUntil: "networkidle0",
        timeout: 0,
      });

      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
      });

      const outputDir = path.resolve(
        __dirname,
        "../../../public/pdf"
      );

      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, {
          recursive: true,
        });
      }

      const fileName = `Form63_${Date.now()}.pdf`;
      const filePath = path.join(outputDir, fileName);

      fs.writeFileSync(filePath, pdfBuffer);

      return {
        fileName,
        filePath,
      };
    } finally {
      await browser.close();
    }
  } catch (error) {
    console.error("Form63 PDF Helper Error:", error);
    throw error;
  }
};

module.exports = {
  Form63PDFHelper,
};
