const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer");
const Handlebars = require("handlebars");

// =====================================================
// HELPERS
// =====================================================

const imageToBase64 = (imgPath) => {
  try {
    if (!imgPath) return "";
    if (imgPath.startsWith("data:image")) return imgPath;

    const file = fs.readFileSync(imgPath);
    const ext = path.extname(imgPath).replace(".", "").toLowerCase();
    const mime = ext === "jpg" ? "jpeg" : ext;

    return `data:image/${mime};base64,${file.toString("base64")}`;
  } catch {
    return "";
  }
};

const formatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatAmount = (num) =>
  Number(num || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// =====================================================
// MARATHI NUMBER TO WORDS
// =====================================================

const numberToMarathiWords = (num) => {
  const units = [
    "", "एक", "दोन", "तीन", "चार", "पाच", "सहा", "सात", "आठ", "नऊ",
    "दहा", "अकरा", "बारा", "तेरा", "चौदा", "पंधरा", "सोळा", "सतरा", "अठरा", "एकोणीस",
    "वीस", "एकवीस", "बावीस", "तेवीस", "चोवीस", "पंचवीस", "सव्वीस", "सत्तावीस", "अठ्ठावीस", "एकोणतीस",
    "तीस", "एकतीस", "बत्तीस", "तेहेतीस", "चौतीस", "पस्तीस", "छत्तीस", "सदतीस", "अडतीस", "एकोणचाळीस",
    "चाळीस", "एकेचाळीस", "बेचाळीस", "त्रेचाळीस", "चव्वेचाळीस", "पंचेचाळीस", "सेहेचाळीस", "सत्तेचाळीस", "अठ्ठेचाळीस", "एकोणपन्नास",
    "पन्नास", "एकावन्न", "बावन्न", "त्रेपन्न", "चोपन्न", "पंचावन्न", "छप्पन्न", "सत्तावन्न", "अठ्ठावन्न", "एकोणसाठ",
    "साठ", "एकसष्ट", "बासष्ट", "त्रेसष्ट", "चौसष्ट", "पासष्ट", "सहासष्ट", "सत्तेसष्ट", "अडुसष्ट", "एकोणसत्तर",
    "सत्तर", "एकाहत्तर", "बहात्तर", "त्र्याहत्तर", "चौर्याहत्तर", "पंच्याहत्तर", "शहात्तर", "सत्त्याहत्तर", "अठ्ठ्याहत्तर", "एकोणऐंशी",
    "ऐंशी", "एक्याऐंशी", "ब्याऐंशी", "त्र्याऐंशी", "चौर्याऐंशी", "पंच्याऐंशी", "शहाऐंशी", "सत्त्याऐंशी", "अठ्ठ्याऐंशी", "एकोणनव्वद",
    "नव्वद", "एक्याण्णव", "ब्याण्णव", "त्र्याण्णव", "चौर्याण्णव", "पंच्याण्णव", "शहाण्णव", "सत्त्याण्णव", "अठ्ठ्याण्णव", "नव्व्याण्णव",
    "शंभर",
  ];

  const getWords = (n) => {
    if (n === 0) return "";
    if (n <= 100) return units[n];
    if (n < 1000) return units[Math.floor(n / 100)] + "शे " + getWords(n % 100);
    if (n < 100000) return getWords(Math.floor(n / 1000)) + " हजार " + getWords(n % 1000);
    if (n < 10000000) return getWords(Math.floor(n / 100000)) + " लाख " + getWords(n % 100000);
    return getWords(Math.floor(n / 10000000)) + " कोटी " + getWords(n % 10000000);
  };

  if (!num || num === 0) return "शून्य रुपये";
  return getWords(Math.floor(num)).trim() + " रुपये";
};

// =====================================================
// MAP ROWS -> TEMPLATE DATA
// =====================================================

/**
 * Repo `getPaymentDetailsPDF` returns rows with columns:
 *   REFNO, VOUCHERNO, TRANSDATE, ZONEENAME, CHQNO, CHQBOOKNO,
 *   PAYMENTTYPE, ACCNO, ACCNAME, AMT, PARTYNAME, PARTYCODE,
 *   NARRATION, ULBID, PACNO, PCACCNAME, deyakdharak, TRANSNO
 *
 * Each row = one payment-det line (debit side).
 * The payment's CR side comes from PCACCNAME/PACNO.
 */
const mapPaymentRowsToTemplate = (rows) => {
  if (!rows || rows.length === 0) return null;

  const first = rows[0];

  // ---- Header ----
  const voucherNo = first.VOUCHERNO || first.voucherno || first.REFNO || "";
  const date = formatDate(first.TRANSDATE || first.transdate);
  const department = first.ZONEENAME || first.zoneename || "";
  const partyName = first.PARTYNAME || first.partyname || first.deyakdharak || "";
  const narration = first.NARRATION || first.narration || "";
  const inwardBillNo = first.TRANSNO || first.transno || first.REFNO || "";
  const workOrderNo = first.REFNO || first.refno || "";
  const paymentType = first.PAYMENTTYPE || first.paymenttype || "";
  const chequeNo = first.CHQNO || first.chqno || "";
  const chequeBookNo = first.CHQBOOKNO || first.chqbookno || "";

  // ---- भाग ख : items (each row = debit line) ----
  let grandTotal = 0;
  const items = rows.map((r, i) => {
    const amt = Number(r.AMT || r.amt || 0);
    grandTotal += amt;

    return {
      index: i + 1,
      name: r.ACCNAME || r.accname || r.NARRATION || r.narration || "",
      qty: "",
      rate: "",
      unit: "",
      code: r.ACCNO || r.accno || "",
      total: formatAmount(amt),
    };
  });

  // ---- वजाती आणि वसुली (deductions) ----
  // Payment side has no deduction concept in this view; keep empty by default.
  // If you later add a view column, map it here.
  const deductions = [];
  const totalDeduction = 0;

  const netTotal = grandTotal - totalDeduction;

  // ---- भाग ग : budget/audit rows ----
  const budgetItems = rows.map((r) => ({
    budgetCode: r.PACNO || r.pacno || "",
    budgetName: r.PCACCNAME || r.pcaccname || "",
    budgetProvision: "",
    previousPaid: "",
    currentPaid: formatAmount(r.AMT || r.amt || 0),
    totalExpense: formatAmount(r.AMT || r.amt || 0),
    balance: "",
    mbRefNo: "",
    stockRefNo: "",
  }));

  // ---- Cheque / date for page 2 ----
  const chequeDate = ""; // not in view; add CHQDATE if available in future

  return {
    // Header
    corporationName: "",
    logo: "",
    rightLogo: "",

    // भाग क
    voucherNo,
    date,
    department,
    inwardBillNo,
    partyName,
    workOrderNo,
    narration,
    paymentType,
    billDetailsStatus: paymentType,

    // भाग ख
    items,
    grandTotal: formatAmount(grandTotal),

    // Deductions
    deductions,
    totalDeduction: formatAmount(totalDeduction),

    // Totals
    netTotal: formatAmount(netTotal),
    netTotalWords: numberToMarathiWords(netTotal),

    // भाग ग
    budgetItems,

    // Page 2 — audit / cheque / journal
    auditRefNo: first.REFNO || first.refno || "",
    auditDate: date,
    approvalDate: date,
    journalNo: first.REFNO || first.refno || "",
    journalDate: date,
    chequeNo,
    chequeDate,
    chequeBookNo,
    bankName: "",
    payMode: paymentType,
    gstNo: "",

    // QR code (optional)
    qrCodeUrl: "",
  };
};

// =====================================================
// MAIN HELPER
// =====================================================

const generatePaymentPDFV2 = async ({
  rows,
  corporationName,
  corporationLogo,
  ulbId,
  refno,
}) => {
  try {
    if (!rows || rows.length === 0) {
      throw new Error("No data found for PDF generation");
    }

    const templatePath = path.resolve(
      __dirname,
      "../../templates/Form64Directpayment.html"
    );

    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found at: ${templatePath}`);
    }

    const templateHtml = fs.readFileSync(templatePath, "utf8");
    const template = Handlebars.compile(templateHtml);

    const logo = imageToBase64(corporationLogo);

    const mapped = mapPaymentRowsToTemplate(rows);
    mapped.corporationName = corporationName;
    mapped.logo = logo;

    const html = template(mapped);

    // Chrome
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
      await page.setContent(html, { waitUntil: "networkidle0", timeout: 0 });

      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "8mm", right: "8mm", bottom: "8mm", left: "8mm" },
      });

      const outputDir = path.resolve(__dirname, "../../../public/pdf");
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const safeRef = String(refno || "NA").replace(/[^\w-]/g, "");
      const fileName = `Payment_${safeRef}_${ulbId}_${Date.now()}.pdf`;
      const filePath = path.join(outputDir, fileName);

      fs.writeFileSync(filePath, pdfBuffer);

      return { fileName, filePath };
    } finally {
      await browser.close();
    }
  } catch (error) {
    console.error("PaymentPDFV2 Helper Error:", error);
    throw error;
  }
};

module.exports = {
  generatePaymentPDFV2,
};