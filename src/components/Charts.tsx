import { useEffect, useRef } from "react";
import * as d3 from "d3";

type DataValue = number | null | (number | null)[];
export type DataPoint = [number, DataValue];

interface ChartProps {
  title: string;
  data: DataPoint[];
}

export const Chart = ({ title, data }: ChartProps) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!data || data.length === 0) return;

    const firstValidDataPoint = data.find((d) => d && d[1] !== null);
    if (!firstValidDataPoint) return; // No valid data to render
    const isMultiSeries = Array.isArray(firstValidDataPoint[1]);

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const margin = { top: 20, right: 30, bottom: 40, left: 50 };
    const width = 600 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const chart = svg
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const xDomain = d3.extent(data, (d) => d[0]) as [number, number];
    const xScale = d3.scaleLinear().domain(xDomain).range([0, width]);

    let yDomain: [number, number];
    if (isMultiSeries) {
      const allValues = data
        .flatMap((d) => (d[1] ? d[1] : []))
        .filter((v) => v !== null);
      yDomain = d3.extent(allValues) as [number, number];
    } else {
      yDomain = d3.extent(data, (d) => d[1] as number) as [number, number];
    }

    const yPadding = (yDomain[1] - yDomain[0]) * 0.1;
    yDomain = [yDomain[0] - yPadding, yDomain[1] + yPadding];

    const yScale = d3.scaleLinear().domain(yDomain).range([height, 0]).nice();

    chart
      .append("g")
      .attr("transform", `translate(0, ${height})`)
      .call(d3.axisBottom(xScale))
      .append("text")
      .attr("y", margin.bottom - 10)
      .attr("x", width / 2)
      .attr("text-anchor", "middle")
      .attr("fill", "currentColor")
      .text("Timestamp");

    chart
      .append("g")
      .call(d3.axisLeft(yScale))
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("y", -margin.left + 15)
      .attr("x", -height / 2)
      .attr("text-anchor", "middle")
      .attr("fill", "currentColor")
      .text("Value");

    if (isMultiSeries) {
      const colors = ["#007bff", "#28a745", "#dc3545"]; // Blue, Green, Red
      const seriesCount = (firstValidDataPoint[1] as (number | null)[]).length;

      for (let i = 0; i < seriesCount; i++) {
        const lineGenerator = d3
          .line<DataPoint>()
          .x((d) => xScale(d[0]))
          .y((d) => {
            const valueArray = d[1] as (number | null)[];
            const value = valueArray?.[i];
            return yScale(value ?? 0);
          })
          .defined((d) => {
            const valueArray = d[1] as (number | null)[];
            return valueArray?.[i] != null;
          });
        chart
          .append("path")
          .datum(data)
          .attr("fill", "none")
          .attr("stroke", colors[i % colors.length])
          .attr("stroke-width", 2)
          .attr("d", lineGenerator);
      }
    } else {
      const lineGenerator = d3
        .line<DataPoint>()
        .x((d) => xScale(d[0]))
        .y((d) => yScale((d[1] as number) ?? 0))
        .defined((d) => d[1] !== null);

      chart
        .append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "steelblue")
        .attr("stroke-width", 2)
        .attr("d", lineGenerator);
    }
  }, [data, title]);

  return (
    <div
      style={{
        padding: "20px",
        border: "1px solid #ccc",
        borderRadius: "8px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
        display: "flex",
        justifyContent: "center",
        flexDirection: "column",
        alignItems: "center",
        maxWidth: "80%",
        margin: "40px auto",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>{title}</h2>
      <svg ref={svgRef}></svg>
    </div>
  );
};
