import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import DateRangeSelector from "../../components/Analytics/DateRangeSelector";
import Filters from "../../components/Analytics/Filters";
import { Button, Menu, message } from "antd";
import Table from "../../components/Table/Table";
import LineChart from "../../components/LineChart/LineChart";
import GraphIcon from "../../assets/icons/GraphIcon";
import * as XLSX from "xlsx";
import {
  fetchDesignations,
  fetchCountriesList,
  fetchServices,
  fetchTeams,
} from "./AnalyticsServices";
import TableIcon from "../../assets/icons/TableIcon";
import {
  fetchRevenue,
  fetchTickets,
} from "../../redux/AnalyticsSlice/AnalyticsSlice";
import dayjs from "dayjs";
import { CONSTANTS } from "../../Constants";
import utc from "dayjs/plugin/utc";

import isoWeek from "dayjs/plugin/isoWeek";
import { formatIndianCurrencyZero } from "../../utils/FixToTwoDecimal";

dayjs.extend(isoWeek);
dayjs.extend(utc);

const convertToISODate = (dateStr) => {
  if (dateStr?.includes("W")) {
    // Handle week format (YYYY-WWW)
    const [year, week] = dateStr?.split("-W")?.map(Number);
    return dayjs()
      .year(year)
      .isoWeek(week)
      .startOf("isoWeek")
      .format("YYYY-MM-DD");
  } else {
    // Handle standard ISO format (YYYY-MM-DDTHH:mm:ss.sssZ)
    return dayjs(dateStr).format("YYYY-MM-DD");
  }
};

const Tab = ({ label, Icon, isSelected, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`flex cursor-pointer items-center text-sm font-normal gap-2 ${
        isSelected ? "text-[#3d3df7]" : "text-black"
      }`}
    >
      {Icon && Icon}
      {label}
    </div>
  );
};

const getExcludedAggregations = (selectedRange) => {
  const { date1 } = selectedRange.value;
  if (!date1 || date1.length < 2) return []; // Ensure valid range

  const startDate = dayjs(date1[0]);
  const endDate = dayjs(date1[1]);
  const diffDays = endDate.diff(startDate, "day"); // Get date difference in days

  switch (true) {
    case diffDays === 0:
      return ["weekly", "monthly", "yearly"]; // Single day -> No long-term aggregations
    case diffDays > 0 && diffDays <= 7:
      return ["weekly", "monthly", "yearly"]; // Less than a week -> No monthly/yearly
    case diffDays > 8 && diffDays <= 30:
      return ["monthly", "yearly"]; // Less than a month -> No yearly
    default:
      return []; // Allow all if more than a month
  }
};

const AnalyticsPage = () => {
  const name = useSelector((el) => el.auth.user.name) || "";
  const revenueData = useSelector((state) => state.analytics?.revenue);
  const ticketsData = useSelector((state) => state.analytics?.tickets);
  const [currentRange, setCurrentRange] = useState("Last 7 Days");
  const [showCompare, setShowCompare] = useState(false);
  const [dateRange1, setDateRange1] = useState([null, null]);
  const [selectedRange, setSelectedRange] = useState({
    label: "Last 7 Days",
    value: {
      date1: [
        dayjs().subtract(6, "day").format("YYYY-MM-DD"),
        dayjs().format("YYYY-MM-DD HH:mm:ss"),
      ],
      date2: [],
    },
  });

  const [leadType, setLeadType] = useState("ALL");

  const [designations, setDesignations] = useState([]);
  const [services, setServices] = useState([]);
  const dispatch = useDispatch();
  const [ticketTimeAggregation, setTicketTimeAggregation] = useState("daily");
  const [revenueTimeAggregation, setRevenueTimeAggregation] = useState("daily");
  const [teams, setTeams] = useState([]);
  const countryIds = useSelector((state) => state?.country?.selectedCountryIds);

  const [selectedFilters, setSelectedFilters] = useState({
    country: [],
    state: [],
    service: [],
    partner: [],
    designation: [],
    team: [],
  });

  const [revnueDistributionByServiceView, setRevnueDistributionByServiceView] =
    useState("table");
  const [revenueView, setRevenueView] = useState("table");

  const [filterOptions, setFilterOptions] = useState({
    states: [],
    services: [],
    partners: [],
    designations: [],
    teams: [],
  });

  useEffect(() => {
    const SetttedFilterOptions = {
      startDate: selectedRange?.value?.date1?.[0]
        ? dayjs(selectedRange.value.date1[0]).toISOString()
        : null,

      endDate: selectedRange?.value?.date1?.[1]
        ? dayjs(selectedRange.value.date1[1]).toISOString()
        : null,

      startDate1: selectedRange?.value?.date2?.[0]
        ? dayjs(selectedRange.value.date2[0]).toISOString()
        : null,

      endDate1: selectedRange?.value?.date2?.[1]
        ? dayjs(selectedRange.value.date2[1]).toISOString()
        : null,
      serviceIds: selectedFilters?.service?.join(","),
      countryIds: countryIds?.join(","),
      teamsIds: selectedFilters?.team?.join(","),
    };
    dispatch(
      fetchTickets({
        ...SetttedFilterOptions,
        type: leadType,
        isCompare: showCompare,
        timeAggregation: ticketTimeAggregation,
      })
    );
    dispatch(
      fetchRevenue({
        ...SetttedFilterOptions,
        isCompare: showCompare,
        timeAggregation: revenueTimeAggregation,
      })
    );
  }, [
    filterOptions,
    dispatch,
    selectedFilters,
    selectedRange,
    leadType,
    revenueTimeAggregation,
    ticketTimeAggregation,
    countryIds,
    showCompare,
  ]);

  const renderRevenue = (page) => {
    let revenueLabels = [];
    let revenueDatasets;

    if (revenueData?.mainPeriod && revenueData?.comparisonPeriod) {
      revenueLabels = revenueData?.mainPeriod?.revenue?.map(
        (data, index) =>
          `${convertToISODate(data._id) || data?._id} / ${
            convertToISODate(
              revenueData?.comparisonPeriod?.revenue?.[index]?._id
            ) ||
            revenueData?.comparisonPeriod?.revenue?.[index]?._id ||
            0
          }`
      );
    } else {
      revenueLabels = revenueData?.mainPeriod?.revenue?.map((data) => {
        return convertToISODate(data._id);
      });
    }

    if (revenueData?.comparisonPeriod) {
      revenueDatasets = [
        {
          data: revenueData?.mainPeriod?.revenue?.map(
            (data) => data.totalRevenue || 0
          ),
          label: `Amount 1 (${selectedRange?.value?.date1?.[0] || ""} to ${
            selectedRange?.value?.date1?.[1] || ""
          })`,
        },
        {
          data: revenueData?.comparisonPeriod?.revenue?.map(
            (data) => data.totalRevenue || 0
          ),
          label: `Amount 2 (${selectedRange?.value?.date2?.[0] || ""} to ${
            selectedRange?.value?.date2?.[1] || ""
          })`,
        },
      ];
    } else {
      revenueDatasets = [
        {
          data: revenueData?.mainPeriod?.revenue?.map(
            (data) => data.totalRevenue || 0
          ),
          label: "Amount",
        },
      ];
    }

    const tableData = revenueLabels?.map((label, index) => [
      label,
      ...revenueDatasets?.map((dataset) => formatIndianCurrencyZero(dataset.data?.[index])),
    ]);

    const downloadExcelForRevenue = (label, data, fileName = "data.xlsx") => {
      // Convert data to a format where each dataset is in a column
      let formattedData = [];

      // Get the longest data array length to align all columns properly
      const maxDataLength = Math.max(...data?.map((item) => item.data.length));

      // Prepare headers (first row)
      const headers = ["Date", ...data?.map((item) => item.label)];
      formattedData.push(headers);

      // Fill the data columns
      for (let i = 0; i < maxDataLength; i++) {
        formattedData.push([
          label[i],
          ...data?.map((item) => item.data[i] ?? ""),
        ]);
      }

      // Create worksheet and workbook
      const ws = XLSX.utils.aoa_to_sheet(formattedData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Write file and trigger download
      XLSX.writeFile(wb, fileName);
    };

    switch (page) {
      case "graph":
        return (
          <div className="pl-6 pt-2">
            <LineChart
              SelectedtimeAggregation={revenueTimeAggregation}
              exclude={getExcludedAggregations(selectedRange)}
              onDownload={() => {
                downloadExcelForRevenue(
                  revenueLabels,
                  revenueDatasets,
                  "revenue.xlsx"
                );
              }}
              setTimeAggregation={(e) => {
                setRevenueTimeAggregation(e);
              }}
              isLegend={true}
              labels={revenueLabels}
              datasets={revenueDatasets}
            />
          </div>
        );
      default:
        return (
          <Table
          rightAlignIndexes={[1,2]}
            SelectedtimeAggregation={revenueTimeAggregation}
            exclude={getExcludedAggregations(selectedRange)}
            onDownload={() => {
              downloadExcelForRevenue(
                revenueLabels,
                revenueDatasets,
                "revenue.xlsx"
              );
            }}
            setTimeAggregation={(e) => {
              setRevenueTimeAggregation(e);
            }}
            headers={["Time", ...revenueDatasets?.map((d) => d.label)]}
            data={tableData}
          />
        );
    }
  };

  const renderTicket = (page) => {
    let seriesType = leadType;

    switch (leadType) {
      case "WIP_LEAD":
        seriesType = "WIP_LEAD";
        break;
      case "NEW_LEAD":
        seriesType = "NEW_LEAD";
        break;
      case "SUPPORT":
        seriesType = "SUPPORT";
        break;
      default:
        seriesType = "WIP_LEAD";
    }

    const timeSeries = ticketsData?.mainPeriod?.[seriesType]?.timeSeries;

    const keys = timeSeries ? timeSeries?.map((item) => item._id) : [];

    const comparedTimeSeries =
      ticketsData?.comparisonPeriod?.[seriesType]?.timeSeries;

    const comparedKey = comparedTimeSeries
      ? comparedTimeSeries?.map((item) => item._id)
      : [];

    let serviceDistributionLabels = [];

    if (ticketsData?.comparisonPeriod) {
      serviceDistributionLabels = keys?.map(
        (data, index) =>
          `${convertToISODate(data) || data} / ${
            convertToISODate(comparedKey[index]) || comparedKey[index] || 0
          }`
      );
    } else {
      serviceDistributionLabels = keys?.map((data) => {
        return convertToISODate(data);
      });
    }

    const convertToServiceDataset = (data) => {
      if (!data || typeof data !== "object") {
        return [];
      }

      return Object.keys(data)
        ?.filter((key) => data[key]?.timeSeries) // Ignore keys without timeSeries (like dateRange)
        ?.map((key) => ({
          label: key,
          data: Object.values(data[key].timeSeries)?.map(
            (entry) => entry.created
          ),
        }));
    };

    const downloadExcelForTickets = (
      label,
      data,
      fileName = "revenue.xlsx"
    ) => {
      // Convert data to a format where each dataset is in a column
      let formattedData = [];

      // Get the longest data array length to align all columns properly
      const maxDataLength = Math.max(...data?.map((item) => item.data.length));

      // Prepare headers (first row)

      const headers = [
        "Date",
        ...data?.map((item, index) =>
          index % 6 >= 3
            ? `${CONSTANTS[item.label] || item.label} (Closed) `
            : item.label
        ),
      ];

      formattedData.push(headers);

      // Fill the data columns
      for (let i = 0; i < maxDataLength; i++) {
        formattedData.push([
          label[i],
          ...data?.map((item) => item.data[i] ?? ""),
        ]);
      }

      // Create worksheet and workbook
      const ws = XLSX.utils.aoa_to_sheet(formattedData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Write file and trigger download
      XLSX.writeFile(wb, fileName);
    };

    const convertToServiceDatasetClosed = (data) => {
      if (!data || typeof data !== "object") {
        return [];
      }

      return Object.keys(data)
        ?.filter((key) => data[key]?.timeSeries) // Ignore keys without timeSeries (like dateRange)
        ?.map((key) => ({
          label: key,
          data: Object.values(data[key].timeSeries)?.map(
            (entry) => entry.closed
          ),
        }));
    };

    const tableData = serviceDistributionLabels?.map((month, index) => [
      month, // First column (Month)
      ...convertToServiceDataset(ticketsData?.mainPeriod)?.map(
        (dataset) => dataset.data?.[index] ?? 0 // Ensure no undefined values
      ),
    ]);

    const closedTableData = serviceDistributionLabels?.map((month, index) => [
      month, // First column (Month)
      ...convertToServiceDatasetClosed(ticketsData?.mainPeriod)?.map(
        (dataset) => dataset.data?.[index] ?? 0 // Ensure no undefined values
      ),
    ]);

    const ComparedTableData = serviceDistributionLabels?.map((month, index) => [
      month, // First column (Month)
      ...convertToServiceDataset(ticketsData?.comparisonPeriod)?.map(
        (dataset) => dataset.data?.[index] ?? 0 // Ensure no undefined values
      ),
    ]);

    const ComparedClosedTableData = serviceDistributionLabels?.map(
      (month, index) => [
        month, // First column (Month)
        ...convertToServiceDatasetClosed(ticketsData?.comparisonPeriod)?.map(
          (dataset) => dataset.data?.[index] ?? 0 // Ensure no undefined values
        ),
      ]
    );

    const mergeDataArrays = (arr1, arr2) => {
      const mergedMap = new Map();

      // Helper function to add data to the map
      const processArray = (arr) => {
        arr.forEach(([date, ...values]) => {
          if (!mergedMap.has(date)) {
            mergedMap.set(date, [...values]);
          } else {
            mergedMap.set(date, [...mergedMap.get(date), ...values]);
          }
        });
      };

      processArray(arr1);
      processArray(arr2);

      // Ensure all rows have equal-length arrays by filling missing values with 0
      const maxLength = Math.max(
        ...Array.from(mergedMap.values())?.map((values) => values.length)
      );

      mergedMap.forEach((values, date) => {
        while (values.length < maxLength) {
          values.push(0);
        }
        mergedMap.set(date, values);
      });

      // Convert back to an array
      return Array.from(mergedMap, ([date, values]) => [date, ...values]);
    };

    const mainData = mergeDataArrays(tableData, closedTableData);
    const compareDate = mergeDataArrays(
      ComparedTableData,
      ComparedClosedTableData
    );

    const finalComapareData = mergeDataArrays(mainData, compareDate);

    const TotalCompareData = finalComapareData?.map((row) => [
      ...row,
      row.slice(1).reduce((sum, num) => sum + num, 0),
    ]);
    const TotalSingleData = mergeDataArrays(tableData, closedTableData)?.map(
      (row) => [...row, row.slice(1).reduce((sum, num) => sum + num, 0)]
    );

    switch (page) {
      case "graph":
        return (
          <div className="pl-6 pt-2">
            <LineChart
              exclude={getExcludedAggregations(selectedRange)}
              isLegend={true}
              onDownload={() =>
                downloadExcelForTickets(
                  serviceDistributionLabels,
                  [
                    ...convertToServiceDataset(ticketsData?.mainPeriod),
                    ...convertToServiceDataset(ticketsData?.comparisonPeriod),
                    ...convertToServiceDatasetClosed(ticketsData?.mainPeriod),
                    ...convertToServiceDatasetClosed(
                      ticketsData?.comparisonPeriod
                    ),
                  ],
                  "tickets.xlsx"
                )
              }
              SelectedtimeAggregation={ticketTimeAggregation}
              setTimeAggregation={setTicketTimeAggregation}
              labels={serviceDistributionLabels}
              datasets={[
                ...convertToServiceDataset(ticketsData?.mainPeriod),
                ...convertToServiceDataset(ticketsData?.comparisonPeriod),
                ...convertToServiceDatasetClosed(ticketsData?.mainPeriod),
                ...convertToServiceDatasetClosed(ticketsData?.comparisonPeriod),
              ]}
            />
          </div>
        );
      default:
        return (
          <Table
            headers={
              ticketsData?.comparisonPeriod
                ? [
                    "Date",
                    ...convertToServiceDataset(ticketsData?.mainPeriod)?.map(
                      (d) =>
                        `${CONSTANTS[d.label]}(${
                          selectedRange?.value?.date1?.[0]
                        } to ${selectedRange?.value?.date1?.[1]})` ||
                        `${d.label}(${selectedRange?.value?.date1?.[0]} to ${selectedRange?.value?.date1?.[1]})`
                    ),
                    ...convertToServiceDatasetClosed(
                      ticketsData?.mainPeriod
                    )?.map(
                      (d) =>
                        `${CONSTANTS[d.label]}(${
                          selectedRange?.value?.date1?.[0]
                        } to ${selectedRange?.value?.date1?.[1]}) (Closed)` ||
                        `${d.label}(${selectedRange?.value?.date1?.[0]} to ${selectedRange?.value?.date1?.[1]}) (Closed)`
                    ),
                    ...convertToServiceDataset(
                      ticketsData?.comparisonPeriod
                    )?.map(
                      (d) =>
                        `${CONSTANTS[d.label]}(${
                          selectedRange?.value?.date1?.[0]
                        } to ${selectedRange?.value?.date1?.[1]})` ||
                        `${d.label}(${selectedRange?.value?.date2?.[0]} to ${selectedRange?.value?.date2?.[1]})`
                    ),
                    ...convertToServiceDatasetClosed(
                      ticketsData?.comparisonPeriod
                    )?.map(
                      (d) =>
                        `${CONSTANTS[d.label]}(${
                          selectedRange?.value?.date1?.[0]
                        } to ${selectedRange?.value?.date1?.[1]}) (Closed)` ||
                        `${d.label}(${selectedRange?.value?.date2?.[0]} to ${selectedRange?.value?.date2?.[1]}) (Closed)`
                    ),
                    "Total",
                  ]
                : [
                    "Month",
                    ...convertToServiceDataset(ticketsData?.mainPeriod)?.map(
                      (d) => CONSTANTS[d.label] || d.label
                    ),
                    ...convertToServiceDatasetClosed(
                      ticketsData?.mainPeriod
                    )?.map(
                      (d) =>
                        `${CONSTANTS[d.label]} (Closed)` || `${d.label}(Closed)`
                    ),
                    "Total",
                  ]
            }
            data={
              ticketsData?.comparisonPeriod ? TotalCompareData : TotalSingleData
            }
            exclude={getExcludedAggregations(selectedRange)}
            onDownload={() =>
              downloadExcelForTickets(
                serviceDistributionLabels,
                [
                  ...convertToServiceDataset(ticketsData?.mainPeriod),
                  ...convertToServiceDataset(ticketsData?.comparisonPeriod),
                  ...convertToServiceDatasetClosed(ticketsData?.mainPeriod),
                  ...convertToServiceDatasetClosed(
                    ticketsData?.comparisonPeriod
                  ),
                ],
                "tickets.xlsx"
              )
            }
            SelectedtimeAggregation={ticketTimeAggregation}
            setTimeAggregation={setTicketTimeAggregation}
          />
        );
    }
  };

  const handleFiltersChange = (filters) => {
    setSelectedFilters(filters);
  };

  const handleRangeChange = (range) => {
    if (range.label !== "Custom Range") {
      setShowCompare(false);
    }
    setSelectedRange(range);
    setTicketTimeAggregation("daily");
    setRevenueTimeAggregation("daily");
  };

  const handleClearAll = () => {
    setDateRange1([null, null]);
    setSelectedFilters({
      country: [],
      state: [],
      service: [],
      partner: [],
      designation: [],
      team: [],
    });
    setShowCompare(false);
    setCurrentRange('Last 7 Days')
    setSelectedRange({
      label: "Last 7 Days",
      value: {
        date1: [
          dayjs().subtract(6, "day").format("YYYY-MM-DD"),
          dayjs().format("YYYY-MM-DD HH:mm:ss"),
        ],
        date2: [],
      },
    });
  };

  const handleCompare = () => {
    if (showCompare) {
      setShowCompare(false);
    } else {
      setShowCompare(true);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [designations, services, teams] = await Promise.all([
          fetchDesignations(),
          fetchServices(),
          fetchTeams({}),
        ]);

        setTeams(teams);
        setDesignations(designations);
        setServices(services);
      } catch (error) {
        message.error(error.message);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const [countries, services, designations] = await Promise.all([
          fetchCountriesList(),
          fetchServices(),
          fetchDesignations(),
        ]);

        setFilterOptions((prev) => ({
          ...prev,
          countries: countries?.map((c) => ({ label: c.name, value: c.id })),
          services: services?.map((s) => ({ label: s.name, value: s.id })),
          designations: designations?.map((d) => ({
            label: d.name,
            value: d.id,
          })),
        }));
      } catch (error) {
        message.error(error.message);
      }
    };

    loadFilterOptions();
  }, []);

  return (
    <div className=" flex flex-col gap-6">
      <div>
        <p className="text-lg font-medium py-4">Welcome {name}!</p>
        <DateRangeSelector
          setDateRange1={setDateRange1}
          dateRange1={dateRange1}
          isCompareEnabled={showCompare}
          setIsCompareEnabled={setShowCompare}
          onRangeChange={handleRangeChange}
          handleCompare={handleCompare}
          setCurrentRange={setCurrentRange}
          currentRange={currentRange}
        />
        <div className="pt-4 flex justify-between gap-4 w-full">
          <Filters
            data={{ services, designations, teams }}
            onFiltersChange={handleFiltersChange}
            selectedFilters={selectedFilters}
          />
          <Button className="" type="default" onClick={handleClearAll}>
            Clear All
          </Button>
        </div>
      </div>
      <div className="flex w-full gap-4">
        <div className="text-base min-w-[250px] font-normal border rounded-md p-4 flex flex-col gap-6 bg-[#c5e0b3] text-center">
          <div className="font-semibold ">
            {revenueData?.comparisonPeriod?.overallSummary?.totalRevenue
              ? "Total Revenue 1"
              : "Total Revenue"}{" "}
          </div>
          <span className="text-base font-normal">
            {formatIndianCurrencyZero(revenueData?.mainPeriod?.overallSummary?.totalRevenue) === 'NaN' ? "0.00" : formatIndianCurrencyZero(revenueData?.mainPeriod?.overallSummary?.totalRevenue)}
          </span>
        </div>
        {revenueData?.comparisonPeriod?.overallSummary?.totalRevenue && (
          <div className=" border rounded-md p-4 flex flex-col gap-6 bg-[#b3c6e7] min-w-[250px]  text-center">
            <div className="font-semibold text-base">Total Revenue 2</div>
            <span className="text-base font-normal">
              {formatIndianCurrencyZero(revenueData?.comparisonPeriod?.overallSummary?.totalRevenue) === "NaN" ? "0.00" : formatIndianCurrencyZero(revenueData?.comparisonPeriod?.overallSummary?.totalRevenue)}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-6">
        {/* Revenue */}
        <div className="flex flex-col w-full gap-4 border rounded-lg">
          <div className="flex items-center gap-5 p-4">
            <div className="text-[#151314] text-base font-medium leading-snug">
              Revenue
            </div>
            <Tab
              label="Graph View"
              Icon={<GraphIcon isActive={revenueView === "graph"} />}
              isSelected={revenueView === "graph"}
              onClick={() => setRevenueView("graph")}
            />
            <Tab
              label="Table View"
              Icon={<TableIcon isActive={revenueView === "table"} />}
              isSelected={revenueView === "table"}
              onClick={() => setRevenueView("table")}
            />
          </div>
          {renderRevenue(revenueView)}
        </div>

        {/* Ticket Distribution  */}
        <Menu
          mode="horizontal"
          selectedKeys={leadType}
          onClick={(e) => setLeadType(e.key)}
          className="flex-grow w-full"
        >
          <>
            <Menu.Item key="ALL">All</Menu.Item>
            <Menu.Item key="WIP_LEAD">WIP Leads</Menu.Item>
            <Menu.Item key="NEW_LEAD">New Leads</Menu.Item>
            <Menu.Item key="SUPPORT">Support Leads</Menu.Item>
          </>
        </Menu>

        <div className="flex flex-col w-full gap-4 border rounded-lg">
          <div className="flex items-center gap-5">
            <div className="text-[#151314] text-base font-medium leading-snug p-4">
              Ticket Distribution
            </div>
            <Tab
              label="Graph View"
              Icon={
                <GraphIcon
                  isActive={revnueDistributionByServiceView === "graph"}
                />
              }
              isSelected={revnueDistributionByServiceView === "graph"}
              onClick={() => setRevnueDistributionByServiceView("graph")}
            />
            <Tab
              label="Table View"
              Icon={
                <TableIcon
                  isActive={revnueDistributionByServiceView === "table"}
                />
              }
              isSelected={revnueDistributionByServiceView === "table"}
              onClick={() => setRevnueDistributionByServiceView("table")}
            />
          </div>
          {renderTicket(revnueDistributionByServiceView)}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
