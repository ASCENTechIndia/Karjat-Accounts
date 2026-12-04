const { executeQuery } = require("../../../db/queryExecutor");

// ======================================
// BANK DEPOSIT SUMMARY
// ======================================

const getBankDepositSummary = async (params) => {
  try {
    // ✅ Optional deptId filter
    const hasDeptId =
      params.deptId !== undefined &&
      params.deptId !== null &&
      params.deptId !== "";

    const deptFilter = hasDeptId ? "AND DEPTID = :deptId" : "";

    const query = `
      SELECT
          DEPARTMENT,
          glcode,
          accno,
          SUM(AMOUNT) AS AMOUNT,
          DEPTID,
          accountname,
          glcodeg,
          accnog
      FROM vw_bankdeposit --vw_bankdeposit_krj (this view is use for karjat)
      WHERE TRUNC(Recdate)
            BETWEEN TO_DATE(:fromDate,'DD-MON-YYYY')
            AND TO_DATE(:toDate,'DD-MON-YYYY')
        AND ULB = :ulbId
        ${deptFilter}
      GROUP BY
          glcode,
          accno,
          DEPARTMENT,
          DEPTID,
          accountname,
          glcodeg,
          accnog
      ORDER BY
          DEPARTMENT,
          glcode,
          accno
    `;

    const bindParams = {
      fromDate: params.fromDate,
      toDate: params.toDate,
      ulbId: Number(params.ulbId),
    };

    // ✅ Only bind deptId when present
    if (hasDeptId) {
      bindParams.deptId = Number(params.deptId);
    }

    return await executeQuery(query, bindParams);
  } catch (err) {
    throw err;
  }
};

// ======================================
// BANK DEPOSIT DETAILS
// ======================================

const getBankDepositDetails = async (params) => {
  try {
    // ✅ Optional deptId filter
    const hasDeptId =
      params.deptId !== undefined &&
      params.deptId !== null &&
      params.deptId !== "";

    const deptFilter = hasDeptId ? "AND DEPTID = :deptId" : "";

    const query = `
      SELECT
          recno,
          chequeno,
          challano,
          TRUNC(Recdate) AS Recdate,
          rmode,
          recmodname,
          chequeno,
          cheqdt,
          bankname,
          SUM(amount) AS amount,
          department||' Bill Collection Receipt Number '||recno||',Receipt Date '||TRUNC(Recdate)||', Received from '||APPLICANTNAME||' '|| case when deptid=7 then 'Property No.' when deptid=24 then 'Connection No.' else 'No. is' end ||'--'||propno AS Remark
      FROM vw_bankdeposit --vw_bankdeposit_krj (this view will use for karjat)
      INNER JOIN prop.vw_recmodeconfig
          ON recmodeid = rmode
         AND ulbid = ulb
      WHERE TRUNC(Recdate)
            BETWEEN TO_DATE(:fromDate,'DD-MON-YYYY')
            AND TO_DATE(:toDate,'DD-MON-YYYY')
        AND ULB = :ulbId
        ${deptFilter}
      GROUP BY
      deptid,
      department,
      APPLICANTNAME,
      propno,
          recno,
          chequeno,
          challano,
          TRUNC(Recdate),
          rmode,
          recmodname,
          chequeno,
          cheqdt,
          bankname
      ORDER BY
          Recdate DESC,
          recno
    `;

    const bindParams = {
      fromDate: params.fromDate,
      toDate: params.toDate,
      ulbId: Number(params.ulbId),
    };

    // ✅ Only bind deptId when present
    if (hasDeptId) {
      bindParams.deptId = Number(params.deptId);
    }

    return await executeQuery(query, bindParams);
  } catch (err) {
    throw err;
  }
};

module.exports = {
  getBankDepositSummary,
  getBankDepositDetails,
};