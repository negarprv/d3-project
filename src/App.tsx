import { useEffect, useState } from "react";
import { Chart, type DataPoint } from "./components/Charts";

interface ChartData {
  title: string;
  data: DataPoint[];
}

export default function App() {
  const [charts, setCharts] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dataUrl =
      "https://gist.githubusercontent.com/neysidev/15a03751c9732a5a13b4ff1e1a3afe8d/raw/data.json";

    fetch(dataUrl)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
      })
      .then((data: ChartData[]) => {
        setCharts(data);
        setIsLoading(false);
      })
      .catch((error: Error) => {
        console.error("Error fetching data: ", error);
        setError(error.message);
        setIsLoading(false);
      });
  }, []);

  const renderContent = () => {
    if (isLoading) {
      return <p style={{ fontSize: "1.2em" }}>Loading chart data...</p>;
    }

    if (error) {
      return <p style={{ color: "red" }}>Error loading data: {error}</p>;
    }

    return (
      <div>
        {charts.map((chart, index) => (
          <Chart key={index} title={chart.title} data={chart.data} />
        ))}
      </div>
    );
  };

  return (
    <div style={{ padding: "20px", width: "100%" }}>
      <div
        style={{
          borderBottom: "2px solid #eee",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: "10px",
          padding: "20px",
          marginBottom: "40px",
        }}
      >
        <h1>Frontend Developer Technical Test</h1>
        <p>Negar Parvaresh - negar@gmail.com</p>
      </div>
      {renderContent()}
    </div>
  );
}
