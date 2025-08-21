import React, { useEffect, useState } from "react";
import { Spin, Table } from "antd";
import Column from "antd/es/table/Column";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { formatIndianCurrencyZero } from "../../../utils/FixToTwoDecimal";
import axiosInstance from "../../../utils/axiosInstance";
import CustomPagination from "../../CustomPagination/CustomPagination";

const fetchGstPayments = async (page, limit, countryIds, leadId) => {
  try {
    const params = {
      page,
      limit,
      ...(countryIds && { countryIds }),
      leadId: leadId,
    };
    const response = await axiosInstance.get("/api/v1/payments/gst-payments", {
      params: params,
    });

    return response.data.data;
  } catch (error) {
    console.error("Error fetching GST payments:", error);
  }
};

const LeadPayment = ({ leadData }) => {
  const [data, setData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const countryIds = useSelector((state) => state.country?.selectedCountryIds);
  const role = useSelector((state) => state.auth?.role);
  const isAdminSuperAdmin =
    role === "Super Admin" || role?.toLowerCase() === "admin";

  const handleFetchData = async () => {
    setIsLoading(true);
    const res = await fetchGstPayments(
      currentPage || 1,
      10,
      countryIds.join(","),
      leadData?._id
    );
    setData(res);
    setIsLoading(false);
    return;
  };

  const handlePageChange = (page) => {
    setCurrentPage(page.page);
  };

  useEffect(() => {
    handleFetchData();
  }, [currentPage, leadData]);

  return (
    <div>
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
          {isAdminSuperAdmin && (
            <Column
              title="Invoice No"
              dataIndex="InvoiceNo"
              key="InvoiceNo"
              render={(data, record) => {
                return (
                  <a
                    className="underline text-blue-500"
                    href={record?.invoiceUrl}
                    target="_blank"
                  >
                    {data}
                  </a>
                );
              }}
            />
          )}
          <Column title="GSTIN" dataIndex="GSTIN" key="GSTIN" />
          <Column
            title="Invoice Date"
            dataIndex="InvoiceDate"
            key="InvoiceDate"
            render={(date) => dayjs(date).format("D MMM YYYY")}
          />
          <Column
            align="right"
            title="Invoice Value"
            dataIndex="InvoiceValue"
            key="InvoiceValue"
            render={(value) => formatIndianCurrencyZero(value)}
          />
          <Column
            align="right"
            title="GST"
            dataIndex="TaxableValue"
            key="TaxableValue"
            render={(value, record) => {
              return formatIndianCurrencyZero(record.InvoiceValue - value + (Number(record.couponDiscount) || 0));
            }}
          />
          <Column
            align="right"
            title="Taxable Value"
            dataIndex="TaxableValue"
            key="TaxableValue"
            render={(value, record) => {
              console.log(record);
              return formatIndianCurrencyZero(
                value - (Number(record.couponDiscount) || 0)
              );
            }}
          />

          <Column
            align="right"
            title="Base Price"
            dataIndex="basePrice"
            render={(_, record) => (
              <span>
                {record?.basePrice === null
                  ? "Custom"
                  : formatIndianCurrencyZero(record?.basePrice)}
              </span>
            )}
          />

          <Column
            align="right"
            title="Partner Amount"
            dataIndex="absoluteShare"
            key="absoluteShare"
            render={(value) => {
              return value === null
                ? "Manual"
                : formatIndianCurrencyZero(Number(value)) || 0;
            }}
          />
          <Column
            align="right"
            title="Partner Share"
            dataIndex="percentageShare"
            key="percentageShare"
            render={(value, record) => {
              return value || 0;
            }}
          />
          {/* <Column
            title="Action"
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
          /> */}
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

export default LeadPayment;
