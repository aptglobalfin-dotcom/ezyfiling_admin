import React, { useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Select } from "antd";
import { CONSTANTS, timeAggregation } from "../../Constants";
import { Option } from "antd/es/mentions";
import Download from "../../assets/icons/downloadIcon.svg";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Color palette for unique colors
const colors = [
  "#FF0000", // Red
  "#00FF00", // Green
  "#0000FF", // Blue
  "#FFFF00", // Yellow
  "#FF00FF", // Magenta
  "#00FFFF", // Cyan
  "#800000", // Maroon
  "#808000", // Olive
  "#008000", // Dark Green
  "#800080", // Purple
  "#008080", // Teal
  "#000080", // Navy
  "#FFA500", // Orange
  "#FFC0CB", // Pink
  "#A52A2A", // Brown
  "#D2691E", // Chocolate
  "#FFD700", // Gold
  "#B0C4DE", // Light Steel Blue
];

const LineChart = ({
  labels,
  datasets,
  setTimeAggregation,
  onDownload,
  isLegend = false,
  exclude = [],
  SelectedtimeAggregation,
}) => {
  const [hiddenDatasets, setHiddenDatasets] = useState({});

  // Toggle dataset visibility
  const toggleDatasetVisibility = (index) => {
    setHiddenDatasets((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const chartData = {
    labels,
    datasets: datasets?.map((dataset, index) => ({
      ...dataset,
      label: CONSTANTS[dataset.label] || dataset.label,
      fill: false,
      borderColor: colors[index % colors.length], // Assign unique color
      backgroundColor: colors[index % colors.length],
      tension: 0.1,
      spanGaps: true,
      hidden: hiddenDatasets[index] || false, // Toggle visibility
    })),
  };

  const options = {
    responsive: true,
    plugins: {
      tooltip: {
        enabled: true,
        callbacks: {
          title: (tooltipItems) => tooltipItems[0].label,
          label: (tooltipItem) =>
            `${tooltipItem.dataset.label}: ${tooltipItem.raw}`,
        },
      },
      legend: { display: false }, // Hide default legend
    },
    scales: {
      x: {
        border: { display: false },
        grid: { display: false, drawBorder: false },
        ticks: { padding: 10 },
      },
      y: {
        border: { display: false },
        grid: { color: "#e1e1e1", drawBorder: false, lineWidth: 0.5 },
        ticks: { padding: 10 },
      },
    },
  };

  return (
    <div className="relative chart-container p-4 w-full">
      <div style={{ height: "400px", width: "100%", position: "relative" }}>
        <Line
          data={chartData ?? { labels: [], datasets: [] }}
          options={{
            ...options,
            maintainAspectRatio: false,
          }}
        />
      </div>

      {/* Custom Legend */}
      {isLegend &&
        (datasets.length === 12 ||
          datasets.length === 2 ||
          datasets.length === 1 ||
          datasets.length === 6) && (
          <div className="flex flex-col w-full items-center gap-6 mt-4">
            {/* First Group (Part 1) */}
            <div className="border-2 border-gray-400 p-4 rounded-lg w-fit">
              {(datasets.slice(6, 12).length > 0 ||
                datasets.slice(0, 4).length === 4) && (
                <h3 className="text-center font-bold mb-2">Range 1</h3>
              )}
              <div className="flex flex-wrap justify-center gap-4">
                {(() => {
                  const labelCounts = {}; // Track occurrences for Range 1

                  return datasets.slice(0, 6)?.map((dataset, index) => {
                    const label = CONSTANTS[dataset.label] || dataset.label;
                    labelCounts[label] = (labelCounts[label] || 0) + 1;
                    const modifiedLabel =
                      labelCounts[label] % 2 === 0
                        ? `${label} (Closed)`
                        : label;
                    const shouldAppend = Math.floor(index / 3) % 2 === 1;

                    return (
                      <div
                        key={index}
                        className="flex items-center cursor-pointer"
                        onClick={() => toggleDatasetVisibility(index)}
                      >
                        <span
                          className="w-4 h-4 rounded-full inline-block mr-2"
                          style={{
                            backgroundColor: colors[index % colors.length],
                            opacity: hiddenDatasets[index] ? 0.3 : 1,
                          }}
                        ></span>
                        <span
                          className={
                            hiddenDatasets[index] ? "line-through" : ""
                          }
                        >
                          {modifiedLabel}
                          {shouldAppend ? "" : ""}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Second Group (Part 2) */}
            {datasets.slice(6, 12).length > 0 && (
              <div className="border-2 border-gray-400 p-4 rounded-lg w-fit">
                <h3 className="text-center font-bold mb-2">Range 2</h3>
                <div className="flex flex-wrap justify-center gap-4">
                  {(() => {
                    const labelCounts = {}; // Track occurrences for Range 2

                    return datasets.slice(6, 12)?.map((dataset, index) => {
                      const label = CONSTANTS[dataset.label] || dataset.label;
                      labelCounts[label] = (labelCounts[label] || 0) + 1;
                      const modifiedLabel =
                        labelCounts[label] % 2 === 0
                          ? `${label} (Closed)`
                          : label;
                      const shouldAppend = Math.floor(index / 3) % 2 === 1;

                      return (
                        <div
                          key={index + 6}
                          className="flex items-center cursor-pointer"
                          onClick={() => toggleDatasetVisibility(index + 6)}
                        >
                          <span
                            className="w-4 h-4 rounded-full inline-block mr-2"
                            style={{
                              backgroundColor:
                                colors[(index + 6) % colors.length],
                              opacity: hiddenDatasets[index + 6] ? 0.3 : 1,
                            }}
                          ></span>
                          <span
                            className={
                              hiddenDatasets[index + 6] ? "line-through" : ""
                            }
                          >
                            {modifiedLabel}
                            {shouldAppend ? "" : ""}
                          </span>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
          </div>
        )}

      {isLegend && datasets.length === 4 && (
        <div className="flex flex-col w-full items-center gap-6 mt-4">
          {/* First Group (Part 1) */}
          <div className="border-2 border-gray-400 p-4 rounded-lg w-fit">
            {datasets.slice(2, 4).length > 0 && (
              <h3 className="text-center font-bold mb-2">Range 1</h3>
            )}
            <div className="flex flex-wrap justify-center gap-4">
              {(() => {
                const labelCounts = {}; // Track occurrences for Range 1

                return datasets.slice(0, 2)?.map((dataset, index) => {
                  const label = CONSTANTS[dataset.label] || dataset.label;
                  labelCounts[label] = (labelCounts[label] || 0) + 1;
                  const modifiedLabel =
                    labelCounts[label] % 2 === 0 ? `${label} (Closed)` : label;
                  const shouldAppend = Math.floor(index / 3) % 2 === 1;

                  return (
                    <div
                      key={index}
                      className="flex items-center cursor-pointer"
                      onClick={() => toggleDatasetVisibility(index)}
                    >
                      <span
                        className="w-4 h-4 rounded-full inline-block mr-2"
                        style={{
                          backgroundColor: colors[index % colors.length],
                          opacity: hiddenDatasets[index] ? 0.3 : 1,
                        }}
                      ></span>
                      <span
                        className={hiddenDatasets[index] ? "line-through" : ""}
                      >
                        {modifiedLabel}
                        {shouldAppend ? "" : ""}
                      </span>
                    </div>
                  );
                });
              })()}
            </div>
          </div>

          {/* Second Group (Part 2) */}
          {datasets.slice(2, 4).length > 0 && (
            <div className="border-2 border-gray-400 p-4 rounded-lg w-fit">
              <h3 className="text-center font-bold mb-2">Range 2</h3>
              <div className="flex flex-wrap justify-center gap-4">
                {(() => {
                  const labelCounts = {}; // Track occurrences for Range 2

                  return datasets.slice(2, 4)?.map((dataset, index) => {
                    const label = CONSTANTS[dataset.label] || dataset.label;
                    labelCounts[label] = (labelCounts[label] || 0) + 1;
                    const modifiedLabel =
                      labelCounts[label] % 2 === 0
                        ? `${label} (Closed)`
                        : label;
                    const shouldAppend = Math.floor(index / 3) % 2 === 1;

                    return (
                      <div
                        key={index + 6}
                        className="flex items-center cursor-pointer"
                        onClick={() => toggleDatasetVisibility(index + 6)}
                      >
                        <span
                          className="w-4 h-4 rounded-full inline-block mr-2"
                          style={{
                            backgroundColor:
                              colors[(index + 6) % colors.length],
                            opacity: hiddenDatasets[index + 6] ? 0.3 : 1,
                          }}
                        ></span>
                        <span
                          className={
                            hiddenDatasets[index + 6] ? "line-through" : ""
                          }
                        >
                          {modifiedLabel}
                          {shouldAppend ? "" : ""}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Time Aggregation & Download */}
      <div className="absolute -top-16 right-5 flex justify-center gap-4 items-center">
        <Select
          value={SelectedtimeAggregation}
          className="min-w-52"
          defaultValue="daily"
          onChange={setTimeAggregation}
        >
          {timeAggregation
            ?.filter((data) => !exclude.includes(data.value))
            ?.map((data) => (
              <Option key={data.value} value={data.value}>
                {data.label}
              </Option>
            ))}
        </Select>
        {onDownload && (
          <button
            onClick={onDownload}
            className="flex hover:bg-gray-100 border-[1.5px] rounded-md justify-center items-center py-1 px-3 gap-2"
          >
            <img src={Download} alt="" />
            Download
          </button>
        )}
      </div>
    </div>
  );
};

export default LineChart;
