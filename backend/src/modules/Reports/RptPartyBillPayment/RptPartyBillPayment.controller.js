const service = require("./RptPartyBillPayment.service");
const asyncHandler = require("../../../libs/asyncHandler");
const { Form63PDFHelper } = require("../../../utils/pdfHelper/Form63PDFHelper");
const { Form64PDFHelper } = require("../../../utils/pdfHelper/Form64PDFHelper");
const path = require("path");
const { getCorporationService } = require("../../MenuAccess/MenuAccess.service");


const getPartyBillPayment = asyncHandler(async (req, res) => {
  const result = await service.getPartyBillPaymentService(req.body);

  if (!result.rows || result.rows.length === 0) {
    return res.json({
      success: false,
      message: "No records found",
      data: result,
    });
  }

  res.json({
    success: true,
    message: "Party bill payment fetched successfully",
    data: result,
  });
});

// ===== FORM 64 =====
const getForm64Report = asyncHandler(async (req, res) => {
  const result = await service.getForm64ReportService(req.body);

  if (!result.rows || result.rows.length === 0) {
    return res.json({
      success: false,
      message: "No Data Found for Form64",
      data: result,
    });
  }

  res.json({
    success: true,
    message: "Form64 data fetched successfully",
    data: result,
  });
});

// ===== FORM 63 =====
const getForm63Report = asyncHandler(async (req, res) => {
  const result = await service.getForm63ReportService(req.body);

  if (!result.rows || result.rows.length === 0) {
    return res.json({
      success: false,
      message: "No Data Found for Form63",
      data: result,
    });
  }

  res.json({
    success: true,
    message: "Form63 data fetched successfully",
    data: result,
  });
});

const generateForm63PDF = asyncHandler(async (req, res) => {
  try {
    const result =
      await service.getForm63ReportService(req.body);

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No Data Found",
      });
    }

    const corpInfo = await getCorporationService(req.body);
    const corporationName = corpInfo.ABC_MUNICIPAL_TEXT || "";
    const corporationLogo = corpInfo.ULBLOGO || "";

    const pdf = await Form63PDFHelper({
      reportData: result.rows,
      corporationName,
      corporationLogo,
    });

    const baseUrl =
      `${req.protocol}://${req.get("host")}`;

    const pdfUrl =
      `${baseUrl}/pdf/${path.basename(pdf.filePath)}`;

    return res.json({
      success: true,
      message: "PDF Generated Successfully",
      fileName: pdf.fileName,
      pdfUrl,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

const generateForm64PDF = asyncHandler(async (req, res) => {
  try {
    const result =
      await service.getForm64ReportService(req.body);

    if (!result.rows || result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No Data Found",
      });
    }

    const corpInfo = await getCorporationService(req.body);
    const corporationName = corpInfo.ABC_MUNICIPAL_TEXT || "";
    const corporationLogo = corpInfo.ULBLOGO || "";

    const pdf = await Form64PDFHelper({
      reportData: result.rows,
      corporationName,
      corporationLogo,
    });

    const baseUrl =
      `${req.protocol}://${req.get("host")}`;

    const pdfUrl =
      `${baseUrl}/pdf/${path.basename(pdf.filePath)}`;

    return res.json({
      success: true,
      message: "PDF Generated Successfully",
      fileName: pdf.fileName,
      pdfUrl,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});



module.exports = { getPartyBillPayment, getForm63Report, getForm64Report, generateForm63PDF, generateForm64PDF };
