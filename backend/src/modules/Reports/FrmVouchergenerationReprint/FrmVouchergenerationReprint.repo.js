const { executeQuery } = require("../../../db/queryExecutor");

async function getVoucherGenerationReprintRepo(payload) {
  console.log("📤 Repo: Fetch Voucher Generation Reprint", payload);

  const { fromDate, toDate, ulbId } = payload;

  const sql = `
     SELECT
      prevchno,
      TRUNC(transdate) AS transdate,
      SUM(cramt) AS cramt,
      refno,
      chqno,
      partyname,
      zoneename,
      partyid,
      zoneid, deptname, manualno, systembillno, transno,
username, drglcode, draccno, cracname, amt,
cramt, balamt, narration, ulbid, chqdate, chqbookno, bankname,
paymode, grossamount, voucherdate, userid, gstno
    FROM vw_vchgendtlsrpt
    WHERE TRUNC(transdate)
      BETWEEN TO_DATE(:fromDate,'DD-MM-YYYY')
      AND TO_DATE(:toDate,'DD-MM-YYYY')
      AND ulbid = :ulbId
    GROUP BY
      prevchno,
      TRUNC(transdate),
      refno,
      chqno,
      partyname,
      zoneename,
      partyid,
      zoneid, deptname, manualno, systembillno, transno,
username, drglcode, draccno, cracname, amt,
cramt, balamt, narration, ulbid, chqdate, chqbookno, bankname,
paymode, grossamount, voucherdate, userid, gstno
    ORDER BY
      prevchno,
      TRUNC(transdate)
  `;

  const binds = {
    fromDate,
    toDate,
    ulbId,
  };

  const result = await executeQuery(sql, binds);

  if (!result.success) {
    throw new Error(result.error);
  }

  return result.rows;
}

async function getVoucherGenerationReprintRepo1(payload) {
  console.log("📤 Repo: Fetch Voucher Generation Reprint", payload);

  const { ulbId, refno } = payload;

  const sql = `
     SELECT
      prevchno,
      TRUNC(transdate) AS transdate,
      SUM(cramt) AS cramt,
      refno,
      chqno,
      partyname,
      zoneename,
      partyid,
      zoneid, deptname, manualno, systembillno, transno,
username, drglcode, draccno, cracname, amt,
cramt, balamt, narration, ulbid, chqdate, chqbookno, bankname,
paymode, grossamount, voucherdate, userid, gstno
    FROM vw_vchgendtlsrpt
    WHERE 
      ulbid = :ulbId
      AND refno = :refno
    GROUP BY
      prevchno,
      TRUNC(transdate),
      refno,
      chqno,
      partyname,
      zoneename,
      partyid,
      zoneid, deptname, manualno, systembillno, transno,
username, drglcode, draccno, cracname, amt,
cramt, balamt, narration, ulbid, chqdate, chqbookno, bankname,
paymode, grossamount, voucherdate, userid, gstno
    ORDER BY
      prevchno,
      TRUNC(transdate)
  `;

  const binds = {
    ulbId,
    refno
  };

  const result = await executeQuery(sql, binds);

  if (!result.success) {
    throw new Error(result.error);
  }

  return result.rows;
}

// PRINT PDF API
// async function getVoucherGenerationPrintRepo(payload) {
//   console.log("📤 Repo: Fetch Voucher Generation Print", payload);

//   const { refNo, ulbId } = payload;

//   const sql = `
//     SELECT
//       REFNO,
//       PARTYID,
//       PARTYNAME,
//       ZONEENAME,
//       ZONEID,
//       DRGLCODE,
//       DRACCNO,
//       AMT,
//       USERNAME,
//       CRACNAME,
//       CRAMT,
//       NARRATION,
//       ULBID,
//       PREVCHNO,
//       DEPTNAME,
//       MANUALNO,
//       SYSTEMBILLNO,
//       TRANSNO,
//       BALAMT,
//       CHQNO,
//       CHQDATE,
//       CHQBOOKNO,
//       BANKNAME,
//       PAYMODE,
//       TRANSDATE,
//       GROSSAMOUNT,
//       VOUCHERDATE
//     FROM vw_vchgendtlsrpt
//     WHERE REFNO = :refNo
//       AND ULBID = :ulbId
//   `;

//   const sql2 = `
//     SELECT
//       glcode,
//       accno,
//       amount,
//       accname,
//       ulbid,
//       transno,
//       payamt
//     FROM vw_vchgendtlsrpt_details
//     WHERE transno = :refNo
//       AND ulbid = :ulbId
//   `;

//   const binds = {
//     refNo,
//     ulbId,
//   };

//   const result1 = await executeQuery(sql, binds);

//   if (!result1.success) {
//     throw new Error(result1.error);
//   }

//   const result2 = await executeQuery(sql2, binds);

//   if (!result2.success) {
//     throw new Error(result2.error);
//   }

//   return {
//     mainData: result1.rows,

//     taxDetails: result2.rows,
//   };
// }

async function getVoucherGenerationPrintRepo(payload) {
  console.log("📤 Repo: Fetch Voucher Generation Print", payload);

  const { refNo, ulbId, partyId = null } = payload;

  let sql = `
    SELECT
      REFNO,
      PARTYID,
      PARTYNAME,
      ZONEENAME,
      ZONEID,
      DRGLCODE,
      DRACCNO,
      AMT,
      USERNAME,
      CRACNAME,
      CRAMT,
      NARRATION,
      ULBID,
      PREVCHNO,
      DEPTNAME,
      MANUALNO,
      SYSTEMBILLNO,
      TRANSNO,
      BALAMT,
      CHQNO,
      CHQDATE,
      CHQBOOKNO,
      BANKNAME,
      PAYMODE,
      TRANSDATE,
      GROSSAMOUNT,
      VOUCHERDATE,
      userid,
      gstno
    FROM vw_vchgendtlsrpt
    WHERE REFNO = :refNo
      AND ULBID = :ulbId
  `;

  if ((ulbId == 870 || ulbId == 1690) && partyId && partyId.trim() !== "") {
    sql += ` AND partyid = :partyId`;
  }

  let sql2 = "";
  if (ulbId == 870 || ulbId == 1690) {
    sql2 = `
      SELECT
        glcode,
        accno,
        amount,
        accname,
        ulbid,
        transno,
        payamt,
        userid,
        gstno
      FROM vw_vchgendtlsrpt_details_smkc
      WHERE transno = :refNo
        AND ulbid = :ulbId
    `;
  } else {
    sql2 = `
      SELECT
        glcode,
        accno,
        amount,
        accname,
        ulbid,
        transno,
        payamt
      FROM vw_vchgendtlsrpt_details
      WHERE transno = :refNo
        AND ulbid = :ulbId
    `;
  }

  if ((ulbId == 870 || ulbId == 1690) && partyId && partyId.trim() !== "") {
    sql2 += ` AND partyid = :partyId`;
  }

  const binds = {
    refNo,
    ulbId,
  };

  if ((ulbId == 870 || ulbId == 1690) && partyId && partyId.trim() !== "") {
    binds.partyId = partyId;
  }

  const result1 = await executeQuery(sql, binds);

  if (!result1.success) {
    throw new Error(result1.error);
  }

  const result2 = await executeQuery(sql2, binds);

  if (!result2.success) {
    throw new Error(result2.error);
  }

  console.log("sql : ", sql);
  console.log("sql2 : ", sql2);

  return {
    mainData: result1.rows,
    taxDetails: result2.rows,
  };
}


const getVoucherDetailsNew = async (transNo, ulbid) => {
  console.log("transNo ", transNo);

  try {
    // First Query - Existing Voucher Details
    const query = `
      SELECT *
      FROM vw_vchgendtlsrpt_details
      WHERE transno = :transNo
    `;


     const bindParams1 = {
      transNo: transNo,
    };

    // Second Query - Dummy Budget View
    const query2 = `
     with acc_payment as
      (
      select sum(amount) amount,num_transdet_accno from (
      select     sum(num_transdet_amount) amount,num_transdet_accno from aoac_transdet_def
      inner join aoac_trans_def on num_transdet_transno=num_trans_transno
      where num_trans_trnstypeid in (3,4)  
      and num_trans_ulbid in (1150,1890) and num_trans_sourceid not in (6)
      group by num_transdet_accno
      union all
      select sum(num_vchtransbal_totalamt) amount,num_vchtransbal_accno num_transdet_accno from aoac_vchtransbal_def
      where num_vchtransbal_ulbid in (1150,1890) and --date_vchtransbal_trnsdate<(sysdate)-1 and 
      num_vchtransbal_vchtransbalno not in (:transNo)
      group by num_vchtransbal_accno
      )group by num_transdet_accno
      )
      select 
      AWs.objectcode budget_code,aws.budgetamt budget_amount,nvl(amount,0) previous_expenditure,num_vchprepmst_totalamt current_due,
      nvl(amount,0)+num_vchprepmst_totalamt total_expenditure,aws.budgetamt-(nvl(amount,0)+num_vchprepmst_totalamt) balance_amount,
        num_vchgenmst_trnsno vchgennno
      from  aoac_vchgenmst_def  VG 
      Inner Join aoac_vchprepmst_def VP  On VP.num_vchprepmst_refno=VG.num_vchgenmst_refno and num_vchpremst_ulbid=num_vchgenmst_ulbid
      Inner Join accountview_web AWs  on AWs.accno =VG.num_vchgenmst_draccno  and AWs.glcode =  VG.num_vchgenmst_drgl and VG.num_vchgenmst_ulbid=AWs.ulbid
      left join acc_payment on num_transdet_accno=VG.num_vchgenmst_draccno
      where num_vchgenmst_trnsno in (:transNo)  and  num_vchgenmst_ulbid= :ulbid
    `;
     

    const bindParams2 = {
      transNo: transNo,
      ulbid: ulbid,
    };

    // Execute both queries
    const [result, budgetResult] = await Promise.all([
      executeQuery(query, bindParams1),
      executeQuery(query2, bindParams2),
    ]);

    console.log("Voucher Result:", result);
    console.log("Budget Result:", budgetResult);

    return {
      voucherDetails: result,
      budgetDetails: budgetResult,
    };

  } catch (err) {
    console.error("Error in getVoucherDetails:", err);
    throw err;
  }
};


module.exports = {
  getVoucherGenerationReprintRepo,
  getVoucherGenerationReprintRepo1,
  getVoucherGenerationPrintRepo,
  getVoucherDetailsNew
};
