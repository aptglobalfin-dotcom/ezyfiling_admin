import React, { useState, useRef, useEffect } from "react";
import { CONSTANTS } from "../../../Constants";

const ReportingDropdown = ({
  label,
  options,
  isMultiSelect = false,
  defaultValue = [],
  isRequired = false,
  onSelect,
}) => {

  const [isOpen, setIsOpen] = useState(false);

  const [selectedOptions, setSelectedOptions] = useState([]);

  useEffect(() => {
    setSelectedOptions(options?.filter((option) => defaultValue.includes(option.id)));
  }, [options, defaultValue]);


  const [showError, setShowError] = useState(false);
  const dropdownRef = useRef(null);

  const handleSelect = (option) => {
    let updatedSelection;

    if (isMultiSelect) {
      if (selectedOptions.find((item) => item.id === option.id)) {
        updatedSelection = selectedOptions?.filter(
          (item) => item.id !== option.id
        );
      } else {
        updatedSelection = [...selectedOptions, option];
      }
    } else {
      updatedSelection = [option];
      setIsOpen(false);
    }

    setSelectedOptions(updatedSelection);
    onSelect(isMultiSelect ? updatedSelection?.map((opt) => opt.id) : option.id);
    setShowError(false);
  };

  // Remove tag
  const handleRemove = (option) => {
    const updatedSelection = selectedOptions?.filter(
      (item) => item.id !== option.id
    );
    setSelectedOptions(updatedSelection);
    onSelect(isMultiSelect ? updatedSelection?.map((opt) => opt.id) : "");
  };

  // Validate required field
  const handleValidation = () => {
    if (isRequired && selectedOptions.length === 0) {
      setShowError(true);
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Label */}
      {label && (
        <label className="block text-xs mb-[14px] text-[#64748B]">
          {isRequired && <span className="text-red-500">* </span>}
          {label}
        </label>
      )}

      {/* Dropdown Trigger */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        onBlur={handleValidation} // Validate on blur
        className={`w-full text-left px-[11px] py-1  border ${
          showError ? "border-red-500" : "border-gray-300"
        } rounded-md flex flex-wrap gap-2`}
      >
        {selectedOptions.length > 0 ? (
          selectedOptions?.map((opt) => (
            <span
              key={opt.id}
              className="bg-[#f0f0f0]  px-2 m-1 rounded-md flex items-center gap-2"
            >
              {opt.name}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(opt);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </span>
          ))
        ) : (
          <span className="text-[#bfbfbf]">Select Option</span>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute  py-2  mt-2 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto z-10">
          {options?.map((option, index) => (
            <div
              key={index}
              onClick={() => handleSelect(option)}
              className={`flex items-start gap-2 p-3 hover:bg-gray-100 cursor-pointer ${
                selectedOptions.find((item) => item.id === option.id)
                  ? "bg-[#F6F6FF]"
                  : ""
              }`}
            >
              <div className="flex-grow">
                <p className="font-medium py-[6px] px-2 text-[#6F6FF7] text-xs w-fit bg-[#F6F6FF] border-[#C6C6F7] border rounded">
                  {option.designation}
                </p>
                <p className="font-normal">{option.name}</p>
                <p className="text-xs text-[#898384]">
                  Country:{" "}
                  {option.countries ? option.countries?.map((data) => CONSTANTS[data.name] || data.name).join(", ") : "N/A"} |
                  Service Line:{" "}
                  {option.service ? option.service?.map((data) => CONSTANTS[data.name] || data.name).join(", ") : "N/A"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error Message */}
      {/* {showError && (
        <p className="text-sm text-red-500 mt-1">
          {label || "This field"} is required.
        </p>
      )} */}
    </div>
  );
};

export default ReportingDropdown;
