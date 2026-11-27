const express = require("express");
const router = express.Router();
const auth = require("../../../middlewares/auth.middleware");
const controller = require("./FrmNamuna56.controller");

router.post("/bank-deposit-summary", controller.getBankDepositSummary);

router.post("/bank-deposit-details", controller.getBankDepositDetails);

router.post("/bank-deposit-pdf", controller.generateBankDepositPDF);

module.exports = router;
