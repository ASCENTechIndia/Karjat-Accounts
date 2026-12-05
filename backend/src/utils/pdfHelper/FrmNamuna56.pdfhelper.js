// const fs = require("fs");
// const path = require("path");
// const puppeteer = require("puppeteer");
// const Handlebars = require("handlebars");

// const imageToBase64 = (imgPath) => {
//   try {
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

// const formatNumber = (num) => {
//   return Number(num || 0).toLocaleString("en-IN", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   });
// };

// // Amount in words (Marathi-style English words, same as sample helper spirit)
// const numberToWords = (num) => {
//   const a = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
//     "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
//   const b = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

//   const inWords = (n) => {
//     if (n < 20) return a[n];
//     if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? " " + a[n % 10] : "");
//     if (n < 1000) return a[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + inWords(n % 100) : "");
//     if (n < 100000) return inWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + inWords(n % 1000) : "");
//     if (n < 10000000) return inWords(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + inWords(n % 100000) : "");
//     return inWords(Math.floor(n / 10000000)) + " crore" + (n % 10000000 ? " " + inWords(n % 10000000) : "");
//   };

//   if (!num || num === 0) return "Zero";
//   const rupees = Math.floor(num);
//   const paise = Math.round((num - rupees) * 100);
//   let result = inWords(rupees);
//   if (paise > 0) result += " and " + inWords(paise) + " paise";
//   return result.charAt(0).toUpperCase() + result.slice(1);
// };

// const FrmNamuna56PDFHelper = async ({
//   summaryData,
//   detailsData,
//   filters,
//   corporationName,
//   corporationLogo,
// }) => {
//   try {
//     if (!summaryData?.length && !detailsData?.length) {
//       throw new Error("No data");
//     }

//     const templatePath = path.resolve(
//       __dirname,
//       "../../templates/FrmNamuna56.html"
//     );
//     const templateHtml = fs.readFileSync(templatePath, "utf8");
//     const template = Handlebars.compile(templateHtml);

//     // 🔥 Logo from DB (same as sample helper) with local fallback
//     const logo =
//       corporationLogo ||
//       imageToBase64(path.resolve(__dirname, "../../assets/logo.png"));

//     // ---------- Head rows (right pane) from summary ----------
//     const summaryMap = {};
//     let totalHeadAmount = 0;

//     (summaryData || []).forEach((row) => {
//       const key = row.GLCODE || row.ACCNO || "OTHER";
//       const amount = Number(row.AMOUNT || 0);
//       if (!summaryMap[key]) {
//         summaryMap[key] = {
//           ACCOUNTCODE: row.GLCODE || row.ACCNO || "",
//           ACCOUNTNAME: row.ACCOUNTNAME || row.DEPARTMENT || "",
//           AMOUNT: 0,
//         };
//       }
//       summaryMap[key].AMOUNT += amount;
//       totalHeadAmount += amount;
//     });

//     const headRows = Object.values(summaryMap).map((item) => ({
//       accountCode: item.ACCOUNTCODE,
//       accountHeadName: item.ACCOUNTNAME,
//       headAmount: formatNumber(item.AMOUNT),
//     }));

//     // ---------- Receipt rows (left pane) from details ----------
//     let totalReceiptAmount = 0;
//     const receiptRows = (detailsData || []).map((row, idx) => {
//       const amount = Number(row.AMOUNT || 0);
//       totalReceiptAmount += amount;
//       return {
//         srNo: idx + 1,
//         receiptNo: row.RECNO || row.CHALLANO || "",
//         collectionMode: row.RECMODNAME || row.RMODE || "",
//         chequeNo: row.CHEQUENO || "",
//         bankBranch: row.BANKBRANCH || "",
//         narration: row.NARRATION || "",
//         amount: formatNumber(amount),
//       };
//     });

//     const departmentName =
//       summaryData?.[0]?.DEPARTMENT || filters.departmentName || "";

//     const html = template({
//       // Header
//       leftLogoUrl: logo,
//       rightLogoUrl: logo,
//       corporationName,
//       formNumberText: filters.formNumberText || "नमुना क्रमांक ५९",
//       ruleReferenceText: filters.ruleReferenceText || "",
//       reportTitle: filters.reportTitle || "चलन - नमुना क्रमांक ५९",
//       departmentName,

//       // Meta
//       cashAmount: numberToWords(totalReceiptAmount) + " रुपये",
//       serialNo: filters.serialNo || "-",
//       dateRangeText: `${formatDate(filters.fromDate)} ते ${formatDate(filters.toDate)}`,
//       collectorName: filters.collectorName || "",

//       // Left pane
//       receiptRows,
//       totalReceiptAmount: formatNumber(totalReceiptAmount),

//       // Right pane
//       headRows,
//       totalHeadAmount: formatNumber(totalHeadAmount),

//       // Last page
//       endorsementDate: formatDate(filters.endorsementDate || filters.toDate),
//       endorsementChallanNo: filters.endorsementChallanNo || "-",
//     });

//     // ---------- Puppeteer (same chromePath logic as sample) ----------
//     const chromePath = path.resolve(
//       __dirname,
//       "../../../node_modules/puppeteer/.cache/puppeteer/chrome/win64-135.0.7049.84/chrome-win64/chrome.exe"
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
//     await page.setContent(html, { waitUntil: "domcontentloaded", timeout: 0 });

//     const pdfBuffer = await page.pdf({
//       format: "A4",
//       printBackground: true,
//     });

//     await page.close();
//     await browser.close();

//     const outputDir = path.resolve(__dirname, "../../../public/pdf");
//     if (!fs.existsSync(outputDir)) {
//       fs.mkdirSync(outputDir, { recursive: true });
//     }

//     const fileName = `Namuna56_BankDeposit_${Date.now()}.pdf`;
//     const filePath = path.join(outputDir, fileName);

//     fs.writeFileSync(filePath, pdfBuffer);

//     return { fileName, filePath };
//   } catch (error) {
//     console.error("PDF Error:", error);
//     throw error;
//   }
// };

// module.exports = {
//   FrmNamuna56PDFHelper,
// };



const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");
const Handlebars = require("handlebars");

const imageToBase64 = (imgPath) => {
  try {
    const file = fs.readFileSync(imgPath);
    const ext = path.extname(imgPath).replace(".", "");
    return `data:image/${ext};base64,${file.toString("base64")}`;
  } catch {
    return "";
  }
};

const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-GB");
};

const formatNumber = (num) => {
  return Number(num || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

// Amount in words (Marathi-style English words, same as sample helper spirit)
const numberToWords = (num) => {
  const a = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const b = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

  const inWords = (n) => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? " " + a[n % 10] : "");
    if (n < 1000) return a[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + inWords(n % 100) : "");
    if (n < 100000) return inWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + inWords(n % 1000) : "");
    if (n < 10000000) return inWords(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + inWords(n % 100000) : "");
    return inWords(Math.floor(n / 10000000)) + " crore" + (n % 10000000 ? " " + inWords(n % 10000000) : "");
  };

  if (!num || num === 0) return "Zero";
  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);
  let result = inWords(rupees);
  if (paise > 0) result += " and " + inWords(paise) + " paise";
  return result.charAt(0).toUpperCase() + result.slice(1);
};

const FrmNamuna56PDFHelper = async ({
  summaryData,
  detailsData,
  filters,
  corporationName,
  corporationLogo,
}) => {
  try {
    if (!summaryData?.length && !detailsData?.length) {
      throw new Error("No data");
    }

    const templatePath = path.resolve(
      __dirname,
      "../../templates/FrmNamuna56.html"
    );
    const templateHtml = fs.readFileSync(templatePath, "utf8");
    const template = Handlebars.compile(templateHtml);

    // 🔥 Logo from DB (same as sample helper) with local fallback
    const logo =
      corporationLogo ||
      imageToBase64(path.resolve(__dirname, "../../assets/logo.png"));

    // ---------- Head rows (right pane) from summary ----------
    // 🔥 REMOVED summaryMap to keep each API row separate as requested
    let totalHeadAmount = 0;

    const headRows = (summaryData || []).map((row) => {
      const amount = Number(row.AMOUNT || 0);
      totalHeadAmount += amount; // Add to total for each row

      return {
        accountCode: row.GLCODE || "",
        accountNo:  row.ACCNO || "",
        accountHeadName: row.ACCOUNTNAME || row.DEPARTMENT || "",
        headAmount: formatNumber(amount),
      };
    });

    // ---------- Receipt rows (left pane) from details ----------
    let totalReceiptAmount = 0;
    let totalChequeAmount = 0;
    let totalCashAmount = 0;
    const receiptRows = (detailsData || []).map((row, idx) => {
      const amount = Number(row.AMOUNT || 0);
      totalReceiptAmount += amount;

      if(row.RECMODNAME === "Cash" || row.RMODE === "Cash"){
        totalCashAmount += amount;
      }
      else if(row.RECMODNAME === "Cheque" || row.RMODE === "Cheque"){
        totalChequeAmount += amount;
      }

      return {
        srNo: idx + 1,
        receiptNo: row.RECNO || row.CHALLANO || "",
        collectionMode: row.RECMODNAME || row.RMODE || "",
        chequeNo: row.CHEQUENO || "",
        bankBranch: row.BANKNAME || "",
        narration: row.REMARK || "",
        amount: formatNumber(amount),
      };
    });

    const departmentName =
       filters.departmentName || "ALL";

    const html = template({
      // Header
      leftLogoUrl: logo,
      rightLogoUrl: logo,
      corporationName,
      formNumberText: filters.formNumberText || "नमुना क्रमांक ५६",
      ruleReferenceText: filters.ruleReferenceText || "(नियम क्र. ७८, ८४ ते ८६, ९०, ९६, १०६ पहा)",
      reportTitle: filters.reportTitle || "चलन",
      departmentName,

      // Meta
      cashAmount: numberToWords(totalReceiptAmount) + " रुपये",
      totalCashAmount: formatNumber(totalCashAmount),
      totalChequeAmount: formatNumber(totalChequeAmount),
      serialNo: filters.serialNo || "-",
      dateRangeText: `${formatDate(filters.fromDate)} ते ${formatDate(filters.toDate)}`,
      collectorName: filters.collectorName || "",

      // Left pane
      receiptRows,
      totalReceiptAmount: formatNumber(totalReceiptAmount),

      // Right pane
      headRows,
      totalHeadAmount: formatNumber(totalHeadAmount),

      // Last page
      endorsementDate: formatDate(filters.endorsementDate || filters.toDate),
      endorsementChallanNo: filters.endorsementChallanNo || "-",
    });

    // ---------- Puppeteer (same chromePath logic as sample) ----------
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
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "domcontentloaded", timeout: 0 });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
    });

    await page.close();
    await browser.close();

    const outputDir = path.resolve(__dirname, "../../../public/pdf");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const fileName = `Namuna56_BankDeposit_${Date.now()}.pdf`;
    const filePath = path.join(outputDir, fileName);

    fs.writeFileSync(filePath, pdfBuffer);

    return { fileName, filePath };
  } catch (error) {
    console.error("PDF Error:", error);
    throw error;
  }
};

module.exports = {
  FrmNamuna56PDFHelper,
};