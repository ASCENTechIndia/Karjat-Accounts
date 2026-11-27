import React, { useEffect, useState } from "react";
import { Formik, Form } from "formik";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import config from "@/utils/config.jsx";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import { DatePicker } from "@/components/ui/calendar";
import SearchableSelect from "@/components/SearchableSelect";
import { Input } from "@/components/ui/input";

const initialValues = {
  zoneId: "",
  fromDate: new Date(),
  toDate: new Date(),
  wardCode: "",
  userId: "",
  department: "-1",
  exportType: "pdf",
};

const FrmNamuna56 = () => {
  const { user } = useAuth();
  const token = user?.token;
  const ulbId = user?.ulbId;
  const deptId = config.deptId;
  const navigate = useNavigate();

  const BASE_URL = import.meta.env.VITE_BASE_URL;

  const [departments, setDepartments] = useState([]);

  const fetchDepartments = async () => {
    try {
      const res = await axios.post(
        `${BASE_URL}/api/Receipt/departments`,
        {
          ulbid: ulbId,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        },
      );

      const data = res.data.data || [];

      const formattedData = [{ DEPTID: "-1", DEPTNAME: "-- ALL --" }, ...data];

      setDepartments(formattedData);
    } catch (err) {
      console.error("Department API Error:", err);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, [ulbId]);

  const handleSubmit = async (values) => {
    try {
      console.log(values);

      if (!values.fromDate || !values.toDate) {
        Swal.fire({
          text: "कृपया दिनांक श्रेणी निवडा.",
          confirmButtonColor: "#1e3a8a",
        });
        return;
      }

      Swal.fire({
        title: "Processing...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const formatDate = (date) => {
        if (!date) return null;

        const d = new Date(date);

        const day = String(d.getDate()).padStart(2, "0");

        const month = d
          .toLocaleString("en-US", { month: "short" })
          .toUpperCase();

        const year = d.getFullYear();

        return `${day}-${month}-${year}`;
      };
      const payload = {
        fromDate: formatDate(values.fromDate),
        toDate: formatDate(values.toDate),
        ulbId: Number(ulbId),
      };

      // Department is optional.
      // Send deptId only when a specific department is selected.
      if (values.department && values.department !== "-1") {
        payload.deptId = Number(values.department);
      }

      if (values.exportType === "pdf") {
        const { data } = await axios.post(
          `${BASE_URL}/api/FrmNamuna56/bank-deposit-pdf`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        Swal.close();

        if (data.success) {
          window.open(data.pdfUrl, "_blank");
        } else {
          Swal.fire({
            icon: "error",
            text: data.message || "Unable to generate PDF",
            confirmButtonColor: "#1e3a8a",
          });
        }

        return;
      }
    } catch (err) {
      console.error("Error:", err);
      Swal.close();
      Swal.fire({
        text:
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Something went wrong. Please try again.",
        confirmButtonColor: "#1e3a8a",
      });
    }
  };

  return (
    <Formik initialValues={initialValues} onSubmit={handleSubmit}>
      {({ values, setFieldValue }) => {
        return (
          <Form>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-2 sm:px-4 mt-4 sm:mt-6"
            >
              <Card className="border shadow-sm">
                <CardHeader className="border-b">
                  <CardTitle className="text-lg font-semibold">
                    Namuna 56
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                        <Label text="From Date" />
                        <span>:</span>
                      </div>

                      <DatePicker
                        value={values.fromDate}
                        onChange={(date) => setFieldValue("fromDate", date)}
                        className="w-full h-9"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                        <Label text="To Date" />
                        <span>:</span>
                      </div>

                      <DatePicker
                        value={values.toDate}
                        onChange={(date) => setFieldValue("toDate", date)}
                        className="w-full h-9"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                      <div className="sm:w-36 shrink-0 flex justify-start sm:justify-between items-center">
                        <Label text="Department" />
                        <span>:</span>
                      </div>
                      <Select
                        value={values.department}
                        onValueChange={(v) => setFieldValue("department", v)}
                      >
                        <SelectTrigger className="w-full h-9 overflow-hidden">
                          <SelectValue placeholder="-- विकल्प निवडा --" />
                        </SelectTrigger>

                        <SelectContent>
                          {departments.map((d) => (
                            <SelectItem
                              key={d.DEPTID}
                              value={d.DEPTID.toString()}
                            >
                              {d.DEPTNAME}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex justify-center flex-wrap gap-4 pt-4">
                    <Button
                      type="submit"
                      className="bg-blue-900 text-white px-6 h-9"
                    >
                      प्रक्रिया
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      className="px-6 h-9"
                      onClick={() => navigate("/HomePage/FrmHomePage")}
                    >
                      बाहेर जा
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default FrmNamuna56;
