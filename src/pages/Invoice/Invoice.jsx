import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { Button, DatePicker, Space, Spin, Table } from "antd";
import Column from "antd/es/table/Column";
import dayjs from "dayjs";
import CustomPagination from "../../components/CustomPagination/CustomPagination";
import Download from "../../assets/icons/downloadIcon.svg";
import * as XLSX from "xlsx";
import { useSelector } from "react-redux";
import { formatIndianCurrencyZero } from "../../utils/FixToTwoDecimal";

const { RangePicker } = DatePicker;

const fetchGstPayments = async (
  startDate,
  endDate,
  page,
  limit,
  countryIds
) => {
  try {
    const params = {
      page,
      limit,
      ...(startDate && endDate ? { startDate, endDate } : {}),
      ...(countryIds && { countryIds }),
    };
    const response = await axiosInstance.get("/api/v1/payments/gst-payments", {
      params: params,
    });

    return response.data.data;
  } catch (error) {
    console.error("Error fetching GST payments:", error);
  }
};

const fetchGstPaymentsForDownload = async (
  startDate,
  endDate,
  page,
  limit,
  countryIds
) => {
  try {
    const params = {
      page,
      limit,
      startDate,
      endDate,
      ...(countryIds && { countryIds }),
    };

    const response = await axiosInstance.get("/api/v1/payments/gst-payments", {
      params: params,
    });

    return response.data.data;
  } catch (error) {
    console.error("Error fetching GST payments:", error);
    throw error;
  }
};

const Invoice = () => {
  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState([]);
  const countryIds = useSelector((state) => state.country?.selectedCountryIds);
  const role = useSelector((state) => state.auth?.role);
  const isAdminSuperAdmin = role === "Super Admin" || role?.toLowerCase() === "admin";

  const handleFetchData = async () => {
    setIsLoading(true);
    const res = await fetchGstPayments(
      dateRange?.[0]?.toISOString(),
      dateRange?.[1]?.toISOString(),
      currentPage,
      10,
      countryIds.join(",")
    );
    setData(res);
    setIsLoading(false);
    return;
  };

  const handlePageChange = (page) => {
    setCurrentPage(page.page);
  };

  const handleDateChange = (dates) => {
    if (!dates || dates.length !== 2) return;

    const [start, end] = dates;

    const dayjsDates = [dayjs(start).startOf("day"), dayjs(end).endOf("day")];

    setDateRange(dayjsDates); // Store as Day.js objects
    setCurrentPage(1);
  };

  const disabledFutureDates = (current) => {
    return current && current > dayjs().endOf("day");
  };

  useEffect(() => {
    const [start, end] = dateRange || [];

    const bothDatesPresent = start && end;
    const bothDatesAbsent = !start && !end;

    if (bothDatesPresent || bothDatesAbsent) {
      handleFetchData();
    }
  }, [currentPage, dateRange, countryIds]);

  const handleClearFilter = () => {
    setDateRange([]);
    setCurrentPage(1);
  };

  const exportToExcel = (data, fileName = "GST_Payments") => {
    const exportData = data?.map((item, index) => ({
      "S.No.": index + 1,
      "Client Name": item.ClientName,
      GSTIN: item.GSTIN,
      "Invoice Date": dayjs(item.InvoiceDate).format("D MMM YYYY"),
      "Invoice No": item.InvoiceNo,
      "Invoice Value": item.InvoiceValue,
      "Taxable Value": item.TaxableValue,
      IGST: item.igst,
      CGST: item.cgst,
      SGST: item.sgst,
      "Rate (%)": item.Rate,
      "SAC Code": item.sacCode,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Payments");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    // Create a blob and trigger download
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${fileName}.xlsx`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <h2 className="text-xl mb-10">Invoice</h2>

      <div className="w-full mb-5 flex flex-col gap-2">
        <label htmlFor="">Select Range</label>
        <div className="flex justify-between w-full">
          <Space direction="vertical" size={12}>
            <RangePicker
              value={dateRange}
              onChange={handleDateChange}
              size="small"
              disabledDate={disabledFutureDates}
            />
          </Space>
          <div className="flex items-center gap-2">
            <Button
              disabled={!dateRange?.[0] || !dateRange?.[1]}
              onClick={handleClearFilter}
              type="primary"
            >
              Clear
            </Button>
            <Button
              onClick={async () => {
                setIsLoading(true);
                const res = await fetchGstPaymentsForDownload(
                  dateRange?.[0]?.toISOString(),
                  dateRange?.[1]?.toISOString(),
                  1,
                  data?.total,
                  countryIds.join(",")
                );
                exportToExcel(
                  res?.payments,
                  `invoice_${dayjs(dateRange?.[0]?.toISOString()).format(
                    "DD-MM-YYYY"
                  )}_${dayjs(dateRange?.[1]?.toISOString()).format(
                    "DD-MM-YYYY"
                  )}`
                );
                setIsLoading(false);
              }}
              className="border border-black hover:bg-gray-100 disabled:bg-gray-300 disabled:border-none disabled:cursor-not-allowed"
              disabled={!dateRange?.[0] || !dateRange?.[1]}
              type="outline"
            >
              <img src={Download} alt="" /> Download
            </Button>
          </div>
        </div>
      </div>

      <hr />

      {isLoading ? (
        <div className="min-h-80 w-full flex justify-center items-center">
          <Spin size="large" />
        </div>
      ) : (
        <Table
          dataSource={data?.payments}
          pagination={false}
          scroll={{ x: true }}
          rowKey="_id"
          className="text-nowrap"
        >
          <Column
            title="S.No."
            key="index"
            render={(_, __, index) => (currentPage - 1) * 10 + index + 1}
          />
          <Column title="Client Name" dataIndex="ClientName" key="ClientName" />
          <Column title="GSTIN" dataIndex="GSTIN" key="GSTIN" />
          <Column
            title="Invoice Date"
            dataIndex="InvoiceDate"
            key="InvoiceDate"
            render={(date) => dayjs(date).format("D MMM YYYY")}
          />
          <Column title="Invoice No" dataIndex="InvoiceNo" key="InvoiceNo" />
          <Column
            align="right"
            title="Invoice Value"
            dataIndex="InvoiceValue"
            key="InvoiceValue"
            render={(value) => formatIndianCurrencyZero(value)}
          />
          <Column
            align="right"
            title="Taxable Value"
            dataIndex="TaxableValue"
            key="TaxableValue"
            render={(value, record) => {
              return formatIndianCurrencyZero(
                value - (Number(record.couponDiscount) || 0)
              );
            }}
          />
          <Column
            align="right"
            title="IGST"
            dataIndex="igst"
            key="igst"
            render={(value) => formatIndianCurrencyZero(value)}
          />
          <Column
            align="right"
            title="CGST"
            dataIndex="cgst"
            key="cgst"
            render={(value) => formatIndianCurrencyZero(value)}
          />
          <Column
            align="right"
            title="SGST"
            dataIndex="sgst"
            key="sgst"
            render={(value) => formatIndianCurrencyZero(value)}
          />
          <Column title="Rate (%)" dataIndex="Rate" key="Rate" />
          <Column title="SAC Code" dataIndex="sacCode" key="sacCode" />
          {isAdminSuperAdmin && (
            <Column
              title="Invoice"
              dataIndex="download"
              key="download"
              render={(_, record) => {
                return (
                  <a
                    className="underline text-blue-500"
                    href={record?.invoiceUrl}
                    target="_blank"
                  >
                    Download
                  </a>
                );
              }}
            />
          )}
        </Table>
      )}

      <CustomPagination
        totalCount={data?.total}
        currentPage={currentPage}
        dataPerPage={10}
        handlePageChange={handlePageChange}
      />
    </div>
  );
};

export default Invoice;
