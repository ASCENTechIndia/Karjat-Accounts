// const fs = require("fs");
// const path = require("path");
// const puppeteer = require("puppeteer");
// const Handlebars = require("handlebars");

// // =====================================================
// // HELPERS
// // =====================================================

// const imageToBase64 = (imgPath) => {
//   try {
//     if (!imgPath) return "";
//     if (imgPath.startsWith("data:image")) return imgPath;

//     const file = fs.readFileSync(imgPath);
//     const ext = path.extname(imgPath).replace(".", "").toLowerCase();
//     const mime = ext === "jpg" ? "jpeg" : ext;

//     return `data:image/${mime};base64,${file.toString("base64")}`;
//   } catch {
//     return "";
//   }
// };

// const formatDate = (date) => {
//   if (!date) return "";

//   const d = new Date(date);
//   if (isNaN(d.getTime())) return "";

//   const day = String(d.getDate()).padStart(2, "0");
//   const month = String(d.getMonth() + 1).padStart(2, "0");
//   const year = d.getFullYear();

//   return `${day}-${month}-${year}`;
// };

// const formatAmount = (num) =>
//   Number(num || 0).toLocaleString("en-IN", {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   });

// // =====================================================
// // MARATHI NUMBER TO WORDS
// // =====================================================

// const numberToMarathiWords = (num) => {
//   const units = [
//     "", "एक", "दोन", "तीन", "चार", "पाच", "सहा", "सात", "आठ", "नऊ",
//     "दहा", "अकरा", "बारा", "तेरा", "चौदा", "पंधरा", "सोळा", "सतरा", "अठरा", "एकोणीस",
//     "वीस", "एकवीस", "बावीस", "तेवीस", "चोवीस", "पंचवीस", "सव्वीस", "सत्तावीस", "अठ्ठावीस", "एकोणतीस",
//     "तीस", "एकतीस", "बत्तीस", "तेहेतीस", "चौतीस", "पस्तीस", "छत्तीस", "सदतीस", "अडतीस", "एकोणचाळीस",
//     "चाळीस", "एकेचाळीस", "बेचाळीस", "त्रेचाळीस", "चव्वेचाळीस", "पंचेचाळीस", "सेहेचाळीस", "सत्तेचाळीस", "अठ्ठेचाळीस", "एकोणपन्नास",
//     "पन्नास", "एकावन्न", "बावन्न", "त्रेपन्न", "चोपन्न", "पंचावन्न", "छप्पन्न", "सत्तावन्न", "अठ्ठावन्न", "एकोणसाठ",
//     "साठ", "एकसष्ट", "बासष्ट", "त्रेसष्ट", "चौसष्ट", "पासष्ट", "सहासष्ट", "सत्तेसष्ट", "अडुसष्ट", "एकोणसत्तर",
//     "सत्तर", "एकाहत्तर", "बहात्तर", "त्र्याहत्तर", "चौर्याहत्तर", "पंच्याहत्तर", "शहात्तर", "सत्त्याहत्तर", "अठ्ठ्याहत्तर", "एकोणऐंशी",
//     "ऐंशी", "एक्याऐंशी", "ब्याऐंशी", "त्र्याऐंशी", "चौर्याऐंशी", "पंच्याऐंशी", "शहाऐंशी", "सत्त्याऐंशी", "अठ्ठ्याऐंशी", "एकोणनव्वद",
//     "नव्वद", "एक्याण्णव", "ब्याण्णव", "त्र्याण्णव", "चौर्याण्णव", "पंच्याण्णव", "शहाण्णव", "सत्त्याण्णव", "अठ्ठ्याण्णव", "नव्व्याण्णव",
//     "शंभर",
//   ];

//   const getWords = (n) => {
//     if (n === 0) return "";
//     if (n <= 100) return units[n];

//     if (n < 1000) {
//       return units[Math.floor(n / 100)] + "शे " + getWords(n % 100);
//     }

//     if (n < 100000) {
//       return getWords(Math.floor(n / 1000)) + " हजार " + getWords(n % 1000);
//     }

//     if (n < 10000000) {
//       return getWords(Math.floor(n / 100000)) + " लाख " + getWords(n % 100000);
//     }

//     return getWords(Math.floor(n / 10000000)) + " कोटी " + getWords(n % 10000000);
//   };

//   if (!num || num === 0) return "शून्य रुपये";

//   return getWords(Math.floor(num)).trim() + " रुपये";
// };

// // =====================================================
// // GROUP / MAP DATA FOR TEMPLATE
// // =====================================================

// /**
//  * Maps a single voucher group (all rows with same PREVCHNO)
//  * into the template's Handlebars shape.
//  *
//  * Repo returns columns (uppercase from Oracle):
//  *   PREVCHNO, TRANSDATE, CRAMT, REFNO, CHQNO, PARTYNAME, ZONEENAME,
//  *   PARTYID, ZONEID, DEPTNAME, MANUALNO, SYSTEMBILLNO, TRANSNO,
//  *   USERNAME, DRGLCODE, DRACCNO, CRACNAME, AMT, BALAMT, NARRATION,
//  *   ULBID, CHQDATE, CHQBOOKNO, BANKNAME, PAYMODE, GROSSAMOUNT,
//  *   VOUCHERDATE, USERID, GSTNO
//  */
// const mapVoucherToTemplate = (voucherRows, index) => {
//   // Use the first row for header-level details
//   const first = voucherRows[0];

//   // ----- Header / भाग क -----
//   const voucherNo = first.PREVCHNO || first.prevchno || "";
//   const voucherDate = first.VOUCHERDATE || first.voucherdate || first.TRANSDATE || first.transdate;
//   const date = formatDate(voucherDate);

//   const department = first.DEPTNAME || first.deptname || "";
//   const partyName = first.PARTYNAME || first.partyname || "";
//   const narration = first.NARRATION || first.narration || "";

//   // ----- भाग ख : Items (each row becomes a line item) -----
//   // In reprint data, each row is a ledger entry (DR/CR).
//   // We'll show CR (credit) rows as the main expense lines and
//   // aggregate totals.
//   let grandTotal = 0;
//   let totalDeduction = 0;
//   const items = [];

//   voucherRows.forEach((row, i) => {
//     const amt = Number(row.CRAMT || row.cramt || row.AMT || row.amt || 0);
//     const drglcode = row.DRGLCODE || row.drglcode || "";
//     const cracname = row.CRACNAME || row.cracname || "";
//     const draccno = row.DRACCNO || row.draccno || "";
//     const dept = row.DEPTNAME || row.deptname || "";

//     grandTotal += amt;

//     items.push({
//       index: i + 1,
//       name: cracname || narration || `खाते ${drglcode}`,
//       qty: "",
//       rate: "",
//       unit: "",
//       code: drglcode || draccno || dept,
//       total: formatAmount(amt),
//     });
//   });

//   const netTotal = grandTotal - totalDeduction;

//   // ----- भाग ग : Budget / audit section -----
//   const budgetItems = [
//     {
//       budgetCode: first.DRGLCODE || first.drglcode || "",
//       budgetName: first.DEPTNAME || first.deptname || "",
//       budgetProvision: "",
//       previousPaid: "",
//       currentPaid: formatAmount(grandTotal),
//       totalExpense: formatAmount(grandTotal),
//       balance: "",
//       mbRefNo: "",
//       stockRefNo: "",
//     },
//   ];

//   return {
//     pageNo: index + 1,

//     // Header
//     corporationName: "", // filled later
//     logo: "", // filled later

//     // भाग क
//     voucherNo,
//     date,
//     department,
//     inwardBillNo: first.SYSTEMBILLNO || first.systembillno || first.MANUALNO || first.manualno || "",
//     partyName,
//     workOrderNo: first.TRANSNO || first.transno || "",
//     narration,
//     firstAmount: "",
//     currentAmount: formatAmount(grandTotal),
//     finalAmount: formatAmount(grandTotal),

//     // भाग ख
//     items,
//     grandTotal: formatAmount(grandTotal),

//     // वजाती आणि वसुली
//     deductions: [],
//     totalDeduction: formatAmount(totalDeduction),

//     // Totals
//     netTotal: formatAmount(netTotal),
//     netTotalWords: numberToMarathiWords(netTotal),

//     // भाग ग
//     budgetItems,

//     // Audit / Cheque / Journal
//     auditRefNo: first.REFNO || first.refno || "",
//     auditDate: date,
//     approvalDate: date,
//     journalNo: first.REFNO || first.refno || "",
//     journalDate: date,
//     chequeNo: first.CHQNO || first.chqno || "",
//     chequeDate: formatDate(first.CHQDATE || first.chqdate),
//     bankName: first.BANKNAME || first.bankname || "",
//     payMode: first.PAYMODE || first.paymode || "",
//     gstNo: first.GSTNO || first.gstno || "",

//     // Raw zone/party for reference
//     zoneName: first.ZONEENAME || first.zoneename || "",
//     partyId: first.PARTYID || first.partyid || "",
//     ulbId: first.ULBID || first.ulbid || "",
//   };
// };

// // =====================================================
// // MAIN PDF HELPER
// // =====================================================

// const generateVoucherGenerationReprintPDF = async ({
//   vouchers, // Array of voucher row groups
//   corporationName,
//   corporationLogo,
//   ulbId,
//   details
// }) => {
//   try {
//     if (!vouchers || vouchers.length === 0) {
//       throw new Error("No data found for PDF generation");
//     }

//     // Load template
//     const templatePath = path.resolve(
//       __dirname,
//       "../../templates/Form64BillDeyak.html"
//     );

//     if (!fs.existsSync(templatePath)) {
//       throw new Error(`Template not found at: ${templatePath}`);
//     }

//     const templateHtml = fs.readFileSync(templatePath, "utf8");
//     const template = Handlebars.compile(templateHtml);

//     // Logo
//     const logo = imageToBase64(corporationLogo);

//     // Map every voucher group to template data
//     const voucherPages = vouchers.map((rows, index) => {
//       const mapped = mapVoucherToTemplate(rows, index);
//       mapped.corporationName = corporationName;
//       mapped.logo = logo;
//       return mapped;
//     });

//     const html = template({
//       corporationName,
//       logo,
//       vouchers: voucherPages,
//     });

//     // Chrome path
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

//     try {
//       const page = await browser.newPage();

//       await page.setContent(html, {
//         waitUntil: "networkidle0",
//         timeout: 0,
//       });

//       const pdfBuffer = await page.pdf({
//         format: "A4",
//         printBackground: true,
//         margin: { top: "8mm", right: "8mm", bottom: "8mm", left: "8mm" },
//       });

//       const outputDir = path.resolve(__dirname, "../../../public/pdf");

//       if (!fs.existsSync(outputDir)) {
//         fs.mkdirSync(outputDir, { recursive: true });
//       }

//       const fileName = `VoucherReprint_${ulbId}_${Date.now()}.pdf`;
//       const filePath = path.join(outputDir, fileName);

//       fs.writeFileSync(filePath, pdfBuffer);

//       return {
//         fileName,
//         filePath,
//       };
//     } finally {
//       await browser.close();
//     }
//   } catch (error) {
//     console.error("VoucherGenerationReprint PDF Helper Error:", error);
//     throw error;
//   }
// };

// module.exports = {
//   generateVoucherGenerationReprintPDF,
// };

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
};

// =====================================================
// GROUP / MAP DATA FOR TEMPLATE
// =====================================================

const mapVoucherToTemplate = (voucherRows, index, details = [], budgetResult) => {
  // Use the first row for header-level details
  const first = voucherRows[0];

  // ----- Header / भाग क -----
  const voucherNo = first.PREVCHNO || first.prevchno || "";
  const grossamount = first.GROSSAMOUNT || "";
  const voucherDate =
    first.VOUCHERDATE || first.voucherdate || first.TRANSDATE || first.transdate;
  const date = formatDate(voucherDate);

  const department = first.DEPTNAME || first.deptname || "";
  const partyName = first.PARTYNAME || first.partyname || "";
  const narration = first.NARRATION || first.narration || "";

  // ----- भाग ख : Items (each row becomes a line item) -----
  let grandTotal = 0;
  const items = [];

  voucherRows.forEach((row, i) => {
    const grossamount = Number(row.GROSSAMOUNT || 0);
    const drglcode = row.DRGLCODE || row.drglcode || "";
    const cracname = row.CRACNAME || row.cracname || "";
    const draccno = row.DRACCNO || row.draccno || "";
    const dept = row.DEPTNAME || row.deptname || "";

    grandTotal += grossamount;

    items.push({
      index: i + 1,
      name: drglcode || "",
      qty: "",
      rate: "",
      unit: "",
      code: draccno || "",
      total: formatAmount(grossamount),
    });
  });

  // ----- वजाती आणि वसुली : build from `details` -----
  // details = [{ GLCODE, ACCNO, AMOUNT, ACCNAME, ULBID, TRANSNO, PAYAMT }]
  const deductions = (details || []).map((d) => ({
    name: d.ACCNAME || d.accname || "",
    code: d.ACCNO || d.accno || "",
    amount: formatAmount(d.AMOUNT || d.amount || 0),
  }));

  const totalDeduction = (details || []).reduce(
    (sum, d) => sum + Number(d.AMOUNT || d.amount || 0),
    0
  );

  // निव्वळ देय रकम = एकूण स्थूल रक्कम - एकूण वजाती व वसुली
  const netTotal = grandTotal - totalDeduction;

  // payamt from details[0].PAYAMT (if available)
  const payamt =
    details && details.length
      ? Number(details[0].PAYAMT || details[0].payamt || 0)
      : 0;

  // ----- भाग ग : Budget / audit section -----
const budgetItems = budgetResult.map((b) => ({
  budgetCode: b.BUDGET_CODE || "",
  budgetName: b.BUDGET_CODE || "",
  budgetProvision: formatAmount(b.BUDGET_AMOUNT || 0),
  previousPaid: formatAmount(b.PREVIOUS_EXPENDITURE || 0),
  currentPaid: formatAmount(b.CURRENT_DUE || 0),
  totalExpense: formatAmount(b.TOTAL_EXPENDITURE || 0),
  balance: formatAmount(b.BALANCE_AMOUNT || 0),
  mbRefNo: b.MEASUREMENT_BOOK_REF || "NA",
  stockRefNo: b.STOCK_BOOK_REF || "NA",
}));

  

  

  return {
    pageNo: index + 1,

    // Header
    corporationName: "", // filled later
    logo: "", // filled later

    // भाग क
    voucherNo,
    grossamount,
    date,
    department,
    inwardBillNo:
      first.SYSTEMBILLNO ||
      first.systembillno ||
      first.MANUALNO ||
      first.manualno ||
      "",
    partyName,
    workOrderNo: first.TRANSNO || first.transno || "",
    narration,
    firstAmount: "",
    currentAmount: formatAmount(grandTotal),
    finalAmount: formatAmount(grandTotal),

    // भाग ख
    items,
    grandTotal: formatAmount(grandTotal),

    // वजाती आणि वसुली
    deductions,
    totalDeduction: formatAmount(totalDeduction),

    // Totals
    netTotal: formatAmount(netTotal),
    netTotalWords: numberToMarathiWords(payamt),

    // payamt (optional — expose for template if needed)
    payamt: formatAmount(payamt),

    // भाग ग
    budgetItems,

    // Audit / Cheque / Journal
    auditRefNo: first.REFNO || first.refno || "",
    auditDate: date,
    approvalDate: date,
    journalNo: first.REFNO || first.refno || "",
    journalDate: date,
    chequeNo: first.CHQNO || first.chqno || "",
    chequeDate: formatDate(first.CHQDATE || first.chqdate),
    bankName: first.BANKNAME || first.bankname || "",
    payMode: first.PAYMODE || first.paymode || "",
    gstNo: first.GSTNO || first.gstno || "",

    // Raw zone/party for reference
    zoneName: first.ZONEENAME || first.zoneename || "",
    partyId: first.PARTYID || first.partyid || "",
    ulbId: first.ULBID || first.ulbid || "",
  };
};

// =====================================================
// MAIN PDF HELPER
// =====================================================

const generateVoucherGenerationReprintPDF = async ({
  vouchers, // Array of voucher row groups
  corporationName,
  corporationLogo,
  ulbId,
  details,
  budgetResult, // Array of { GLCODE, ACCNO, AMOUNT, ACCNAME, ULBID, TRANSNO, PAYAMT }
}) => {
  try {
    if (!vouchers || vouchers.length === 0) {
      throw new Error("No data found for PDF generation");
    }

    // Load template
    const templatePath = path.resolve(
      __dirname,
      "../../templates/Form64BillDeyak.html"
    );

    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found at: ${templatePath}`);
    }

    const templateHtml = fs.readFileSync(templatePath, "utf8");
    const template = Handlebars.compile(templateHtml);

    // Logo
    const logo = imageToBase64(corporationLogo);

    // Map every voucher group to template data (pass details)
    const voucherPages = vouchers.map((rows, index) => {
      const mapped = mapVoucherToTemplate(rows, index, details, budgetResult);
      mapped.corporationName = corporationName;
      mapped.logo = logo;
      return mapped;
    });

    const html = template({
      corporationName,
      logo,
      vouchers: voucherPages,
    });

    // Chrome path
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
        margin: { top: "8mm", right: "8mm", bottom: "8mm", left: "8mm" },
      });

      const outputDir = path.resolve(__dirname, "../../../public/pdf");

      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const fileName = `VoucherReprint_${ulbId}_${Date.now()}.pdf`;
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
    console.error("VoucherGenerationReprint PDF Helper Error:", error);
    throw error;
  }
};

module.exports = {
  generateVoucherGenerationReprintPDF,
};