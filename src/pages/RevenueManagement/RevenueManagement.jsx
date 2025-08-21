import { Button, DatePicker, Select, Table } from "antd";
import { Option } from "antd/es/mentions";
import Column from "antd/es/table/Column";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { CONSTANTS } from "../../Constants";
import { formatIndianCurrencyZero } from "../../utils/FixToTwoDecimal";

const RevenueManagement = () => {
  const statusOptions = {
    NEW_LEAD: [
      { label: "Open", id: "OPEN" },
      { label: "Connected", id: "CONNECTED" },
      { label: "Rejected", id: "REJECTED" },
      { label: "Future Reference", id: "FUTURE_REFERENCE" },
      { label: "Converted", id: "CONVERTED" },
    ],
    WIP_LEAD: [
      { label: "Unassigned", id: "FIRST_REVIEW" },
      { label: "Ongoing", id: "ON_GOING" },
      { label: "In Review", id: "IN_REVIEW" },
      { label: "Completed", id: "CLOSED" },
    ],
  };
  const [leadType, setLeadType] = useState(null);
  const [status, setStatus] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [partnerDetails, setPartnerDetails] = useState({});
  const partnerId = useSelector((state) => state.auth?.user?._id);

  useEffect(() => {
    const isBothDatesSelected = dateRange && dateRange[0] && dateRange[1];
    const isNoDateSelected =
      !dateRange ||
      (Array.isArray(dateRange) && dateRange.every((date) => !date));

    if (partnerId && (isBothDatesSelected || isNoDateSelected)) {
      fetchPartnerDetails(partnerId);
    }
  }, [partnerId, status, dateRange, leadType]);

  const navigate = useNavigate();

  const fetchPartnerDetails = async (partnerId) => {
    try {
      let url = `/api/v1/leads/payment-summary?partnerId=${partnerId}`;

      if (leadType) {
        url += `&leadType=${leadType}`;
      }

      if (status) {
        url += `&leadStatus=${status}`;
      }

      if (dateRange && dateRange.length === 2 && dateRange[0] && dateRange[1]) {
        const [startDate, endDate] = dateRange;

        const isoStart = dayjs(startDate).utc().toISOString();
        const isoEnd = dayjs(endDate).endOf("day").utc().toISOString(); // 👈 includes full end day

        url += `&startDate=${isoStart}&endDate=${isoEnd}`;
      }

      const res = await axiosInstance(url);
      setPartnerDetails(res.data.data);
      return res?.data?.data;
    } catch (error) {
      console.error(error);
    }
  };

  const handleClearFilter = () => {
    setLeadType(null);
    setStatus(null);
    setDateRange(null);
  };

  const handleDownLoad = () => {
    const filteredData = partnerDetails?.leadSummaries?.map((data) => ({
      "Lead Id": data?.leadNo,
      "Status": CONSTANTS[data?.leadDetails?.status] || data?.leadDetails?.status,
      "Percentage Share": data?.partnerShare?.percentageShare,
      "Base Price": data?.basePrice === null ? "Custom" : formatIndianCurrencyZero(data?.basePrice),
      "Partner Amount": data?.partnerShare?.totalShare === null ? "Manual" : formatIndianCurrencyZero(data?.partnerShare?.totalShare),
      "Total Payment": data?.totalPayment,
    }));

    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

    // Trigger browser download without file-saver
    XLSX.writeFile(workbook, `${partnerId}.xlsx`);
  };

  return (
    <div>
      <div className="flex w-full gap-4">
        {/* Lead Type */}
        <div className="flex flex-col gap-2 w-full max-w-[30%]">
          <label className="text-sm font-medium mb-1">Lead Type</label>
          <Select
            placeholder="Select Lead Type"
            value={leadType}
            onChange={(value) => {
              setLeadType(value);
              setStatus(null); // reset status on lead type change
            }}
            style={{ width: "100%" }}
          >
            <Option value="NEW_LEAD">New Lead</Option>
            <Option value="WIP_LEAD">WIP Lead</Option>
          </Select>
        </div>

        {/* Status */}
        {leadType && (
          <div className="flex flex-col gap-2 w-full max-w-[30%]">
            <label className="text-sm font-medium mb-1">Status</label>
            <Select
              placeholder="Select Status"
              value={status}
              onChange={setStatus}
              style={{ width: "100%" }}
              allowClear
            >
              {statusOptions[leadType]?.map((s) => (
                <Option key={s.id} value={s.id}>
                  {s.label}
                </Option>
              ))}
            </Select>
          </div>
        )}

        {/* Date Range */}
        {["closed", "converted"].includes(status?.toLowerCase()) && (
          <div className="flex flex-col gap-2 w-full max-w-[30%]">
            <label className="text-sm font-medium mb-1">Date Range</label>
            <DatePicker.RangePicker
              className="h-8"
              value={dateRange}
              onChange={setDateRange}
              size="small"
              disabledDate={(current) =>
                current && current > dayjs().endOf("day")
              }
            />
          </div>
        )}

        <div className="flex justify-end gap-2 w-full items-end">
          <Button type="primary" onClick={handleClearFilter}>
            Clear
          </Button>
          {leadType || status || dateRange ? (
            <Button className="border" onClick={handleDownLoad}>
              Download
            </Button>
          ) : (
            <Button disabled onClick={handleDownLoad}>
              Download
            </Button>
          )}
        </div>
      </div>

      <Table
        dataSource={partnerDetails?.leadSummaries}
        pagination={false}
        scroll={{ x: true }}
        rowKey="key"
      >
        <Column
          title="Lead Id"
          dataIndex="leadId"
          render={(text, record) => (
            <span
              onClick={() => navigate(`/ticket-detail/${record?.leadId}`)}
              style={{ color: "#5757F7", cursor: "pointer" }}
              className="underline"
            >
              {record.leadNo || "-"}
            </span>
          )}
        />

        {/* <Column
          align="right"
          title="Base Price"
          dataIndex="basePrice"
          render={(_, record) => (
            <span>
              {record?.basePrice === null
                ? "manual"
                : formatIndianCurrencyZero(record?.basePrice)}
            </span>
          )}
        /> */}

        <Column
          title="Percentage Share (%)"
          dataIndex="percentageShare"
          render={(_, record) => (
            <span>{record?.partnerShare?.percentageShare}</span>
          )}
        />

        <Column
          title="Status"
          dataIndex="status"
          render={(_, record) => (
            <span>
              {CONSTANTS[record?.leadDetails?.status] ||
                record?.leadDetails?.status}
            </span>
          )}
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
          title="Partner Amount"
          align="right"
          dataIndex="partnerShare"
          render={(_, record) => {
            return record?.partnerShare?.totalShare === null
              ? "Manual"
              : formatIndianCurrencyZero(record?.partnerShare?.totalShare);
          }}
        />
        <Column
          align="right"
          title="Total Payment"
          dataIndex="totalPayment"
          render={(value) => formatIndianCurrencyZero(value)}
        />
      </Table>
    </div>
  );
};

export default RevenueManagement;
