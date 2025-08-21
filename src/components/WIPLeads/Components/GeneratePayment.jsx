import { Button, Checkbox, Input, Select } from "antd";
import React, { useEffect, useState } from "react";
import TextArea from "antd/es/input/TextArea";
import SuccessPopup from "../../utils/components/dialogs/Success";
import RejectPopup from "../../utils/components/dialogs/Reject";
import axiosInstance from "../../../utils/axiosInstance";
import { Option } from "antd/es/mentions";
import { CONSTANTS } from "../../../Constants";
import { fetchRoles } from "../../../api";
import { formatIndianCurrencyZero } from "../../../utils/FixToTwoDecimal";

const Modal = ({ isVisible, onClose, children, title }) => {
  if (!isVisible) return null;
  return (
    <div
      className="modal-overlay fixed inset-0 bg-gray-800 bg-opacity-50 flex justify-center items-center"
      style={{ zIndex: 1000 }}
    >
      <div className="bg-white p-4 rounded-lg shadow-lg max-w-[400px] w-full relative overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <span className="text-xl font-semibold">&times;</span>
          </button>
        </div>
        <div className="border-b border-gray-300 mt-1 mb-1"></div>
        <div className="space-y-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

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
    <div className="text-[14px] mb-1 text-[#898384]">
      {label} {required && <span className="text-red-500">*</span>}
    </div>
    <Input
      value={value}
      className="w-full p-3 text-gray-700 bg-white border rounded-lg"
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

const TextAreaField = ({ label, value, onChange, required, errorMessage }) => (
  <div>
    <div className="text-[14px] mb-1 text-[#898384]">
      {label} {required && <span className="text-red-500">*</span>}
    </div>
    <TextArea
      rows={3}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full p-3 text-gray-700 bg-white border rounded-lg"
    />
    {errorMessage && (
      <div className="text-red-500 text-xs mt-1">{errorMessage}</div>
    )}
  </div>
);

const GeneratePayment = ({
  setVisibleGeneratePayment,
  visibleGeneratePayment,
  leadData,
}) => {
  const [paymentData, setPaymentData] = useState({
    amount: "",
    partner: "",
    comment: "",
    perHrPrice: "",
    percentageShare: "",
    perCasePrice: "",
    isAssignPartner: false,
  });
  const [errorMessages, setErrorMessages] = useState({
    amount: "",
    partner: "",
    perHrPrice: "",
    perCasePrice: "",
    comment: "",
  });
  const [visibleSuccessModal, setVisibleSuccessModal] = useState(false);
  const [visibleRejectModal, setVisibleRejectModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [hourlyRate, setHourlyRate] = useState("");
  const [percentageShare, setPercentageShare] = useState("");
  const [userSearch, setUserSearch] = useState();
  const updatePaymentsData = (value, key) => {
    setPaymentData((prev) => ({ ...prev, [key]: value }));
  };
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hourlyRate) {
      updatePaymentsData(hourlyRate, "perHrPrice");
    }
    if (hourlyRate === null) {
      updatePaymentsData(null, "perHrPrice");
    }
    if (percentageShare) {
      updatePaymentsData(percentageShare, "perCasePrice");
    }
    if (percentageShare === null) {
      updatePaymentsData(null, "perCasePrice");
    }
  }, [hourlyRate, percentageShare]);

  const validateForm = () => {
    let isValid = true;
    let errors = {
      amount: "",
      partner: "",
      comment: "",
    };

    if (!paymentData.amount) {
      errors.amount = "Amount is required.";
      isValid = false;
    }
    if (paymentData.isAssignPartner && !paymentData.partner) {
      errors.partner = "Partner selection is required.";
      isValid = false;
    }
    if (!paymentData.comment) {
      errors.comment = "Comment is required.";
      isValid = false;
    }

    setErrorMessages(errors);
    return isValid;
  };

  const handleDiscardButton = () => {
    setPaymentData({
      amount: "",
      partner: "",
      comment: "",
      perHrPrice: "",
      perCasePrice: "",
      isAssignPartner: false,
    });

    setHourlyRate("");
    setPercentageShare("");
    setVisibleGeneratePayment(false);
  };

  const fetchUser = async () => {
    try {
      const { data: roles } = await fetchRoles();
      const partner = roles?.find((e) => e.name.toLowerCase() === "partners");

      let url = `/api/v1/organization/user?page=1&limit=1000&roleIds=${partner?._id}`;

      if (userSearch) {
        url =
          "/api/v1/organization/user?page=1&limit=1000&" +
          `&search=${userSearch}`;
      }

      const response2 = await axiosInstance.get(url);
      const filteredData2 =
        response2.data.data.users?.map((user) => ({
          designation: user.designation.name,
          name: user.name,
          countries: user.countries,
          service: user.service,
          id: user._id,
          hourlyRate: user.hourlyRate,
          percentageShare: user?.percentageShare,
        })) || [];
      setUsers(filteredData2);
    } catch (error) {
      console.error("Error while calling API:", error);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [userSearch]);

  const handleGeneratePayment = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      let payload = {
        leadId: leadData?._id || "",
        amount: Number(paymentData.amount),
        comment: paymentData.comment,
      };

      if (paymentData.isAssignPartner) {
        payload = {
          ...payload,
          assigneeId: paymentData.partner,
          hourlyRate: Number(paymentData.perHrPrice),
          percentageShare: Number(paymentData.perCasePrice),
          comment: paymentData.comment,
        };
      }

      const response = await axiosInstance.post(
        "/api/v1/payments/generate",
        payload
      );

      if (response?.data?.success === true) {
        setVisibleSuccessModal(true);
        setVisibleGeneratePayment(false);

        setHourlyRate("");
        setPercentageShare("");
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error("Error generating payment:", error);
    }
    setLoading(false);
  };

  return (
    <>
      <Modal
        isVisible={visibleGeneratePayment}
        onClose={() => {
          setVisibleGeneratePayment(false);
          handleDiscardButton();
        }}
        title="Generate Payment"
      >
        <div className="flex flex-col w-full pb-2 border-b mb-4">
          <div className="flex justify-between w-full">
            <div className="text-[14px] my-1  text-[#898384]">Amount</div>
            <div className="text-[14px] my-1  text-[#898384]">
              ₹{formatIndianCurrencyZero(paymentData.amount) || 0}
            </div>
          </div>
          <div className="flex justify-between w-full">
            <div className="text-[14px] my-1  text-[#898384]">GST (18%)</div>
            <div className="text-[14px] my-1  text-[#898384]">
              ₹
              {formatIndianCurrencyZero(
                ((paymentData.amount * 18) / 100).toFixed(2)
              ) || 0}
            </div>
          </div>
        </div>

        {/* Input Fields */}
        <InputField
          label="Enter Amount"
          value={paymentData.amount}
          isNumeric
          placeholder="Enter amount"
          onChange={(value) => updatePaymentsData(value, "amount")}
          required={true}
          errorMessage={errorMessages.amount}
        />

        {paymentData.isAssignPartner && (
          <>
            <div className="text-[14px] my-1  text-[#898384]">
              Partner<span class="text-red-500 ml-1">*</span>
            </div>
            <Select
              required
              labelRender={true}
              label="Per hr Price"
              filterOption={false}
              onChange={(e) => {
                updatePaymentsData(e.value, "partner");
              }}
              onSearch={(e) => setUserSearch(e)}
              showSearch={true}
              className="w-full"
              placeholder="Select Partner"
              labelInValue // Enable labelInValue to control displayed value
              optionLabelProp="label" // Use the `label` prop to display only the name
              errorMessage={"ffff"}
            >
              {users?.map((data) => (
                <Option key={data.id} value={data.id} label={data.name}>
                  <div
                    onClick={() => {
                      setHourlyRate(data.hourlyRate);
                      setPercentageShare(data.percentageShare);
                    }}
                    className="flex-grow p-2"
                  >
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
            {errorMessages.partner && (
              <div className="text-red-500 text-xs mt-1">
                Partner selection is required.
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {hourlyRate && (
                <InputField
                  label="Per hr Price"
                  value={paymentData.perHrPrice}
                  isNumeric
                  placeholder="Enter per hour price"
                  onChange={(value) => updatePaymentsData(value, "perHrPrice")}
                  required={true}
                  errorMessage={errorMessages.perHrPrice}
                />
              )}
              {percentageShare && (
                <InputField
                  label="Percentage Share"
                  value={paymentData.perCasePrice}
                  placeholder="Enter Percentage Share"
                  onChange={(value) =>
                    updatePaymentsData(value, "perCasePrice")
                  }
                  required={true}
                  errorMessage={errorMessages.perCasePrice}
                />
              )}
            </div>
          </>
        )}

        <TextAreaField
          label="Enter Comment"
          value={paymentData.comment}
          onChange={(value) => updatePaymentsData(value, "comment")}
          required={true}
          errorMessage={errorMessages.comment}
        />

        <Checkbox
          checked={paymentData.isAssignPartner}
          onChange={(e) =>
            updatePaymentsData(e.target.checked, "isAssignPartner")
          }
          style={{ color: "#151314" }}
        >
          Assign Partner?
        </Checkbox>

        {/* Action Buttons */}
        <div className="flex justify-center items-center mt-10 space-x-4">
          <Button
            className="w-1/2 py-5 border-1 border-[#3E3EF7] bg-white text-[#3E3EF7] rounded-lg hover:bg-gray-100"
            onClick={handleDiscardButton}
          >
            Discard
          </Button>
          <Button
            disabled={loading}
            className="w-1/2 py-5 bg-[#3E3EF7] text-white rounded-lg"
            onClick={handleGeneratePayment}
          >
            ₹
            {formatIndianCurrencyZero(
              Number(paymentData.amount) + (paymentData.amount * 18) / 100
            ) || 0}{" "}
            | Send
          </Button>
        </div>
      </Modal>

      {visibleSuccessModal && (
        <SuccessPopup
          onSuccess={() => setVisibleSuccessModal(false)}
          onCancel={() => {
            setVisibleSuccessModal(false);
            handleDiscardButton();
          }}
          isShowActionButtons={false}
          message={`A payment request of ₹${formatIndianCurrencyZero(
            Number(paymentData.amount) + (paymentData.amount * 18) / 100
          )} has been sent.`}
        />
      )}
      {visibleRejectModal && (
        <RejectPopup
          onReject={() => setVisibleRejectModal(false)}
          onCancel={() => setVisibleRejectModal(false)}
          isShowComment={false}
          message="Are you sure you want to reject this request?"
        />
      )}
    </>
  );
};

export default GeneratePayment;
