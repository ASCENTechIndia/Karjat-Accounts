const asyncHandler = require("../../../libs/asyncHandler");
const service = require("./FrmNamuna56.service");
const path = require("path");

const { FrmNamuna56PDFHelper } = require("../../../utils/pdfHelper/FrmNamuna56.pdfhelper");
const { getCorporationService } = require("../../MenuAccess/MenuAccess.service");

const getBankDepositSummary = asyncHandler(async (req, res) => {
  const result = await service.getBankDepositSummaryService(req.body);

  if (!result.rows || result.rows.length === 0) {
    return res.json({
      success: false,
      message: "No records found",
      data: result,
    });
  }

  res.json({
    success: true,
    message: "Bank Deposit Summary fetched successfully",
    data: result,
  });
});

const getBankDepositDetails = asyncHandler(async (req, res) => {
  const result = await service.getBankDepositDetailsService(req.body);

  if (!result.rows || result.rows.length === 0) {
    return res.json({
      success: false,
      message: "No records found",
      data: result,
    });
  }

  res.json({
    success: true,
    message: "Bank Deposit Details fetched successfully",
    data: result,
  });
});

const generateBankDepositPDF = asyncHandler(async (req, res) => {
  try {
    const filters = req.body;

    // Fetch both datasets (summary + details) like your real controllers do
    const [summaryResult, detailsResult] = await Promise.all([
      service.getBankDepositSummaryService(filters),
      service.getBankDepositDetailsService(filters),
    ]);

    if (!summaryResult.rows?.length && !detailsResult.rows?.length) {
      return res.status(404).json({
        success: false,
        message: "No records found",
      });
    }

    // ✅ Same corporation service as RptReceiptRegister
    const corpInfo = await getCorporationService({ ulbId: filters.ulbId });

    const corporationName = corpInfo.ABC_MUNICIPAL_TEXT || "";
    const corporationLogo = corpInfo.ULBLOGO || "";

    const pdf = await FrmNamuna56PDFHelper({
      summaryData: summaryResult.rows || [],
      detailsData: detailsResult.rows || [],
      filters,
      corporationName,
      corporationLogo,
    });

    const baseUrl = `${req.protocol}://${req.get("host")}`;
    const pdfUrl = `${baseUrl}/pdf/${path.basename(pdf.filePath)}`;

    return res.json({
      success: true,
      message: "PDF Generated Successfully",
      fileName: pdf.fileName,
      pdfUrl,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "PDF generation failed",
      error: error.message,
    });
  }
});

module.exports = {
  getBankDepositSummary,
  getBankDepositDetails,
  generateBankDepositPDF,
};