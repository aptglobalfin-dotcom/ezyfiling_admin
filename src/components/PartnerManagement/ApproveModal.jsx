import React, { useState } from "react";
import { Input, Select } from "antd";
import { Option } from "antd/es/mentions";
import Form from "antd/es/form/Form";
import { CONSTANTS } from "../../Constants";
import axiosInstance from "../../utils/axiosInstance";
import { useEffect } from "react";
import { fetchRoles } from "../../api";

const InputField = ({
  label,
  value,
  onChange,
  isNumeric,
  placeholder,
  required,
  errorMessage,
}) => (
  <div>
    <div className="text-[14px]  mb-1 text-[#898384]">
      {label} {required && <span className="text-red-500">*</span>}
    </div>
    <Input
      value={value}
      className="w-full px-2 text-gray-700 bg-white border rounded-lg"
      inputMode={isNumeric ? "numeric" : "text"}
      placeholder={placeholder}
      onChange={(e) => {
        const inputValue = e.target.value;
        if (!isNumeric || /^\d*$/.test(inputValue)) {
          onChange(inputValue);
        }
      }}
    />
    {errorMessage && (
      <div className="text-red-500 text-xs mt-1">{errorMessage}</div>
    )}
  </div>
);

const ApproveModal = ({ onSuccess, onCancel, isShowActionButtons = true }) => {
  const [selectedOption, setSelectedOption] = useState("percentage_share");
  const [reportingManagerId, setReportingManagerId] = useState(null);
  const [reportingManagerList, setReportingManagerList] = useState([]);
  const [paymentData, setPaymentData] = useState({
    percentage_share: "",
  });

  const updatePaymentsData = (value, key) => {
    setPaymentData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleManagerSelect = (ids) => {
    setReportingManagerId(ids);
  };

  const GetUserList = async () => {
    const data = await fetchRoles();

    const exceptPartner = data?.data
      ?.filter((data) => data.name?.toLowerCase() !== "partners")
      ?.map((role) => role._id)
      .join(",");
    try {
      const response1 = await axiosInstance.get(
        `/api/v1/organization/user?roleIds=${exceptPartner}`
      );
      const filteredData1 =
        response1.data.data.users?.map((user) => ({
          designation: user.designation.name,
          name: user.name,
          countries: user.countries,
          service: user.service,
          id: user._id,
        })) || [];

      setReportingManagerList(filteredData1);
    } catch {
      console.log("error");
    }
  };

  useEffect(() => {
    GetUserList();
  }, []);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-50"
      style={{ zIndex: 1000 }}
    >
      <div className="relative bg-white rounded-lg w-80 ">
        <div className="flex justify-between items-center p-3">
          <h2 className="text-xl font-semibold text-gray-800 ">Approve</h2>
          <button
            onClick={onCancel}
            className="text-xl text-gray-600 hover:text-gray-800 " // Added pr-4 for more padding
            style={{ zIndex: 10 }}
          >
            &times; {/* Cross symbol to close popup */}
          </button>
        </div>

        <div class="w-full border-t border-gray-300 "></div>

        <div className="mt-2 p-4">
          <label className=" text-[#898384]">Select payment type</label>
          <Select
            placeholder="Select Payment Type"
            value={selectedOption}
            onChange={(value) => {
              setPaymentData({
                perHrPrice: "",
                percentage_share: "",
              });
              setSelectedOption(value);
            }}
            className="w-full mt-2 mb-4"
          >
            {/* <Option value="price_per_hour">Price per hour</Option> */}
            <Option value="percentage_share">Percentage share</Option>
          </Select>

          <div className="">
            {/* {selectedOption.toLowerCase() === "price_per_hour" && (
              <InputField
                label="Per hr Price"
                value={paymentData.perHrPrice}
                isNumeric
                placeholder="Enter per hour price"
                onChange={(value) => updatePaymentsData(value, "perHrPrice")}
                required={true}
              />
            )} */}
            {selectedOption === "percentage_share" && (
              <InputField
                label="Percentage Share"
                value={paymentData.percentage_share}
                placeholder="Enter Percentage Share"
                onChange={(value) =>
                  updatePaymentsData(value, "percentage_share")
                }
                required={true}
              />
            )}

            <div className="mt-4">
              <label className="text-[#898384]" htmlFor="">
                Reporting Manager <span className="text-[#EF4444]">*</span>
              </label>
              <Select
                // mode="multiple"
                onChange={(e) => {
                  handleManagerSelect(e);
                }}
                className="w-full mt-2 mb-4"
                placeholder="Select Reporting Manager"
                labelInValue // Enable labelInValue to control displayed value
                optionLabelProp="label" // Use the `label` prop to display only the name
              >
                {reportingManagerList?.map((data) => (
                  <Option key={data.id} value={data.id} label={data.name}>
                    <div className="flex-grow p-2">
                      <p className="font-medium py-[6px] px-2 text-[#6F6FF7] text-xs w-fit bg-[#F6F6FF] border-[#C6C6F7] border rounded">
                        {data.designation}
                      </p>
                      <p className="font-normal">{data.name}</p>
                      <p className="text-xs text-[#898384]">
                        Country:{" "}
                        {data.countries
                          ? data.countries
                              ?.map((data) => CONSTANTS[data.name] || data.name)
                              .join(", ")
                          : "N/A"}{" "}
                        | Service Line:{" "}
                        {data.service
                          ? data.service
                              ?.map((data) => CONSTANTS[data.name] || data.name)
                              .join(", ")
                          : "N/A"}
                      </p>
                    </div>
                  </Option>
                ))}
              </Select>
            </div>
          </div>
          {/* 
          <h3 className="text-[16px] break-words font-normal text-[#0A0A0B] leading-[24px] text-center mb-4 font-poppins">
            {message}
          </h3> */}
        </div>
        {isShowActionButtons && (
          <div className="flex justify-center space-x-4 mt-2 mb-4">
            <button
              onClick={onCancel}
              className="px-6 py-2 text-[#3E3EF7] border border-[#3E3EF7] bg-white rounded-md hover:bg-gray-100"
            >
              No, Go Back
            </button>

            {paymentData?.percentage_share && reportingManagerId ? (
              <button
                onClick={() =>
                  onSuccess({
                    ...paymentData,
                    reportingManagerId: reportingManagerId?.value,
                  })
                }
                className="px-6 py-2 text-white bg-[#357F2F] border border-[#357F2F] rounded-md hover:opacity-75"
              >
                Approve
              </button>
            ) : (
              <button className="px-6 py-2 text-black bg-gray-400 rounded-md hover:opacity-75">
                Approve
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApproveModal;
