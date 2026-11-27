const repo = require("./FrmNamuna56.repo");

const getBankDepositSummaryService = async (payload) => {
  return await repo.getBankDepositSummary(payload);
};

const getBankDepositDetailsService = async (payload) => {
  return await repo.getBankDepositDetails(payload);
};

module.exports = {
  getBankDepositSummaryService,
  getBankDepositDetailsService,
};