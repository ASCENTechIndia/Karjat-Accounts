import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ShadCNTable from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";

const container = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
};

const RptPartyBillPayment = () => {
  const { user } = useAuth();
  const token = user?.token;
  const ulbId = user?.ulbId;
  const navigate = useNavigate();

  const [voucherList, setVoucherList] = useState([]);
  const [filteredVoucherList, setFilteredVoucherList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [partyOptions, setPartyOptions] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  // Form state
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [isCheck, setIsCheck] = useState(false);
  const [party, setParty] = useState("");

  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const headers = [
    "Date",
    "Trans.No",
    "Party",
    "Narration",
    "Chq.No",
    "Chq. Date",
    "Amount",
    "Form63",
    "Form64",
  ];

  const keyMapping = {
    Date: "date",
    "Trans.No": "transNo",
    Party: "partyName",
    Narration: "narration",
    "Chq.No": "chqNo",
    "Chq. Date": "chqDate",
    Amount: "amount",
    Form63: "form63",
    Form64: "form64",
  };

  const formatDateForAPI = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
  };

  const formatDisplayDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-GB");
  };

  const fetchParties = async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/api/Receipt/party`,
        { ulbid: ulbId },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (res?.data?.data) {
        setPartyOptions(
          res.data.data.map((p) => ({
            label: p.PARTYNAME,
            value: p.NUM_PARTYMST_PARTYID.toString(),
          })),
        );
      }
    } catch (err) {
      console.error("Error fetching parties:", err);
    }
  };

  useEffect(() => {
    if (ulbId) fetchParties();
  }, [ulbId]);

  const fetchVoucherList = async () => {
    try {
      setLoading(true);

      const payload = {
        fromDate: formatDateForAPI(fromDate),
        toDate: formatDateForAPI(toDate),
        ulbId: Number(ulbId),
        partyId: isCheck ? party || "" : "",
      };

      const res = await axios.post(
        `${BASE_URL}/api/RptPartyBillPayment/party-bill-payment`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // ✅ NEW FIX: Check if rows are empty first
      const fetchedRows = res?.data?.data?.rows || [];
      
      if (fetchedRows.length === 0) {
        Swal.fire({
          text: "No record found",
          confirmButtonColor: "#1e3a8a",
        });
        setVoucherList([]);
        setFilteredVoucherList([]);
        return; // Stop execution here so it doesn't hit the else block
      }

      // If data exists, check the success flags (or just set the data)
      if (res?.data?.data?.success) {
        setVoucherList(fetchedRows);
        setFilteredVoucherList(fetchedRows);
      } else {
        setVoucherList([]);
        setFilteredVoucherList([]);
      }
    } catch (error) {
      console.error("Error fetching voucher list:", error);
      setVoucherList([]);
      setFilteredVoucherList([]);
      Swal.fire({
        text: error.response?.data?.message || "यादी मिळवताना त्रुटी आली.",
        confirmButtonColor: "#1e3a8a",
      });
    } finally {
      setLoading(false);
    }
  };
  
 
const handlePrintPDF = async (transNo, type = "63") => {
  try {
    Swal.fire({
      title: "Generating PDF...",
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => Swal.showLoading(),
    });

    const endpoint =
      type === "63"
        ? `${BASE_URL}/api/RptPartyBillPayment/generate-form63-pdf`
        : `${BASE_URL}/api/RptPartyBillPayment/generate-form64-pdf`;

    const payload = {
      refNo: Number(transNo),
      ulbId: Number(ulbId),
    };

    const res = await axios.post(endpoint, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    Swal.close();

    if (res?.data?.success && res?.data?.pdfUrl) {
      window.open(res.data.pdfUrl, "_blank");
    } else {
      throw new Error(
        res?.data?.message || "PDF generation failed"
      );
    }
  } catch (error) {
    Swal.close();

    console.error(`Form ${type} PDF Error:`, error);

    Swal.fire({
      text:
        error.response?.data?.message ||
        error.message ||
        "PDF तयार करताना त्रुटी आली.",
      confirmButtonColor: "#1e3a8a",
    });
  }
};


  const handleSubmit = async () => {
    if (isCheck && !party) {
      Swal.fire({
        text: "कृपया पार्टी निवडा",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    setHasSearched(true);
    await fetchVoucherList();
  };

  const tableRows = filteredVoucherList.map((row) => ({
    date: formatDisplayDate(row.TRNSDATE),
    transNo: row.TRANSNO,
    partyName: row.PARTYNAME,
    narration: row.NARRATION,
    chqNo: row.CHQNO,
    chqDate: formatDisplayDate(row.CHQDATE),
    amount: Number(row.AMOUNT || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
    form63: (
      <Button
        variant="link"
        size="sm"
        className="text-blue-700 px-0 h-auto"
        onClick={() => handlePrintPDF(row.TRANSNO, "63")}
      >
        Print
      </Button>
    ),
    form64: (
      <Button
        variant="link"
        size="sm"
        className="text-blue-700 px-0 h-auto"
        onClick={() => handlePrintPDF(row.TRANSNO, "64")}
      >
        Print
      </Button>
    ),
  }));

  return (
    <motion.div variants={container} initial="hidden" animate="show">
      <Card className="shadow-sm border">
        <CardHeader className="border-b flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <CardTitle className="text-lg font-semibold">
            Party Bill Payment
          </CardTitle>
        </CardHeader>

        <CardContent className="p-4 space-y-6">
          <motion.div
            variants={item}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="sm:w-36 flex justify-between">
                <Label text="तारीख पासून" />
                <span>:</span>
              </div>
              <DatePicker
                value={fromDate}
                onChange={(d) => setFromDate(d)}
                className="w-full h-9"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="sm:w-36 flex justify-between">
                <Label text="तारीख पर्यंत" />
                <span>:</span>
              </div>
              <DatePicker
                value={toDate}
                onChange={(d) => setToDate(d)}
                className="w-full h-9"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <div className="sm:w-36 flex justify-between items-center">
                <Label text="पार्टी" />
                <span>:</span>
              </div>

              <Select
                value={party}
                onValueChange={(value) => {
                  setParty(value);
                  setIsCheck(true); 
                }}
                disabled={false}
              >
                <SelectTrigger className="w-full border rounded-md">
                  <SelectValue placeholder="-- विकल्प निवडा --" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={" "}>-- ALL --</SelectItem>
                  {partyOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </motion.div>

          <div className="flex justify-center gap-4">
            <Button onClick={handleSubmit} disabled={loading}>
              {loading ? "लोड करत आहे..." : "शोधा"}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/HomePage/FrmHomePage")}
            >
              बाहेर
            </Button>
          </div>

          <div className="rounded-lg bg-white overflow-hidden">
            {loading && (
              <div className="py-10 text-center text-sm text-muted-foreground">
                माहिती लोड होत आहे...
              </div>
            )}

            {!loading && hasSearched && filteredVoucherList.length > 0 && (
              <ShadCNTable
                headers={headers}
                data={tableRows}
                keyMapping={keyMapping}
                pagination={true}
                rowsPerPage={10}
                className="max-md:min-w-380"
              />
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default RptPartyBillPayment;