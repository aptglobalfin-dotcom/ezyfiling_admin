import React, { useState, useEffect } from "react";
import { DatePicker, Menu, Switch } from "antd";
import dayjs from "dayjs";
import { Space } from "antd";

const { RangePicker } = DatePicker;

const DateRangeSelector = ({
  onRangeChange,
  handleCompare,
  setIsCompareEnabled,
  isCompareEnabled,
  currentRange,
  setCurrentRange,
  dateRange1, 
  setDateRange1
}) => {
  
  const [dateRange2, setDateRange2] = useState([null, null]);
  const [selectedRange, setSelectedRange] = useState({
    label: "Today",
    value: {
      date1: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
      date2: [],
    },
  });



  // Calculate the number of days between two dates
  const getDaysDifference = (start, end) => {
    return dayjs(end).diff(dayjs(start), "day");
  };

  useEffect(() => {
    if (currentRange !== "Custom") {
      setIsCompareEnabled(false);
      const range = getRangeValue(currentRange, [], []);
      setSelectedRange(range);
      onRangeChange(range);
    }
  }, [currentRange]);

  const handleMenuClick = (key) => {
    setCurrentRange(key);
    if (key !== "Custom") {
      setDateRange1([null, null]);
      setDateRange2([null, null]);
      const range = getRangeValue(key, [], []);
      setSelectedRange(range);
      onRangeChange(range);
    }
  };

  const handleDateChange1 = (dates) => {
    setCurrentRange("Custom");
    setDateRange1(dates);

    if (dates?.[0] && dates?.[1]) {
      // Calculate the duration of the first range
      const daysDiff = getDaysDifference(dates[0], dates[1]);

      // If there's a second range start date, adjust its end date to match the duration
      if (dateRange2?.[0]) {
        const newEndDate = dayjs(dateRange2[0]).add(daysDiff, "day");
        setDateRange2([dateRange2[0], newEndDate]);
        const range = getRangeValue("Custom", dates, [
          dateRange2[0],
          newEndDate,
        ]);
        setSelectedRange(range);
        onRangeChange(range);
      } else {
        const range = getRangeValue("Custom", dates, dateRange2);
        setSelectedRange(range);
        onRangeChange(range);
      }
    }
  };

  const handleDateChange2 = (dates) => {
    if (dates?.[0] && dateRange1?.[0] && dateRange1?.[1]) {
      // Calculate the duration of the first range
      const daysDiff = getDaysDifference(dateRange1[0], dateRange1[1]);

      // Set the end date based on the start date and the duration from range1
      const newEndDate = dayjs(dates[0]).add(daysDiff, "day");
      const adjustedDates = [dates[0], newEndDate];

      setDateRange2(adjustedDates);
      const range = getRangeValue("Custom", dateRange1, adjustedDates);
      setSelectedRange(range);
      onRangeChange(range);
    } else {
      setDateRange2(dates);
      const range = getRangeValue("Custom", dateRange1, dates);
      setSelectedRange(range);
      onRangeChange(range);
    }
  };

  const disabledFutureDates = (current) => {
    return current && current > new Date(); // Disables future dates
  };

  const getRangeValue = (key, dates1, dates2) => {
    switch (key) {
      case "Today":
        return {
          label: "Today",
          value: {
            date1: [
              dayjs().format("YYYY-MM-DD"),
              dayjs().format("YYYY-MM-DD HH:mm:ss"),
            ],
            date2: [],
          },
        };
      case "Last 7 Days":
        return {
          label: "Last 7 Days",
          value: {
            date1: [
              dayjs().subtract(6, "day").format("YYYY-MM-DD"),
              dayjs().format("YYYY-MM-DD HH:mm:ss"),
            ],
            date2: [],
          },
        };
      case "Last 30 Days":
        return {
          label: "Last 30 Days",
          value: {
            date1: [
              dayjs().subtract(29, "day").format("YYYY-MM-DD"),
              dayjs().format("YYYY-MM-DD HH:mm:ss"),
            ],
            date2: [],
          },
        };
      case "Last Month":
        return {
          label: "Last Month",
          value: {
            date1: [
              dayjs()
                .subtract(1, "month")
                .startOf("month")
                .format("YYYY-MM-DD"),
              dayjs().subtract(1, "month").endOf("month").format("YYYY-MM-DD"),
            ],
            date2: [],
          },
        };
      case "Custom":
        return {
          label: "Custom Range",
          value: {
            date1:
              dates1?.[0] && dates1?.[1]
                ? [
                    dates1[0].startOf("day").format("YYYY-MM-DD HH:mm:ss"),
                    dates1[1].endOf("day").format("YYYY-MM-DD HH:mm:ss"),
                  ]
                : [],
            date2:
              dates2?.[0] && dates2?.[1]
                ? [
                    dates2[0].startOf("day").format("YYYY-MM-DD HH:mm:ss"),
                    dates2[1].endOf("day").format("YYYY-MM-DD HH:mm:ss"),
                  ]
                : [],
          },
        };
      default:
        return {
          label: "",
          value: {
            date1: [],
            date2: [],
          },
        };
    }
  };

  return (
    <div className="flex items-center gap-4">
      <Menu
        mode="horizontal"
        selectedKeys={[currentRange]}
        onClick={(e) => handleMenuClick(e.key)}
        className="flex-grow"
      >
        {isCompareEnabled ? (
          <>
            <Menu.Item key="Custom">
              <Space direction="vertical" size={12}>
                <RangePicker
                  value={dateRange1}
                  onChange={handleDateChange1}
                  size="1"
                  disabledDate={disabledFutureDates}
                />
              </Space>
            </Menu.Item>
            <Menu.Item key="Custom">
              <Space direction="vertical" size={12}>
                <RangePicker
                  value={dateRange2}
                  onChange={handleDateChange2}
                  size="1"
                  disabledDate={disabledFutureDates}
                />
              </Space>
            </Menu.Item>
          </>
        ) : (
          <>
            <Menu.Item key="Today">Today</Menu.Item>
            <Menu.Item key="Last 7 Days">Last 7 Days</Menu.Item>
            <Menu.Item key="Last 30 Days">Last 30 Days</Menu.Item>
            <Menu.Item key="Last Month">Last Month</Menu.Item>
            <Menu.Item key="Custom">
              <Space direction="vertical" size={12}>
                <RangePicker
                  value={dateRange1}
                  onChange={handleDateChange1}
                  size="small"
                  disabledDate={disabledFutureDates} // Prevents selecting future dates
                />
              </Space>
            </Menu.Item>
          </>
        )}
      </Menu>
      <Switch
        checked={isCompareEnabled}
        onChange={(checked) => {
          if (!checked) {
            setCurrentRange("Today");
            setDateRange1([null, null]);
            setDateRange2([null, null]);
            const range = getRangeValue("Today", [], []);
            setSelectedRange(range);
            onRangeChange(range);
          } else {
            setDateRange1([null, null]);
            setDateRange2([null, null]);
          }
          setIsCompareEnabled(checked);
          handleCompare();
        }}
      />
      <div className="text-md">Compare</div>
    </div>
  );
};

export default DateRangeSelector;
