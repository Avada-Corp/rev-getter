import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { User } from "../models/user";
import { History } from "../models/history";
import { UserName, getUserNamesAsync } from "../shared/getUserNameByEmail";
import { HistoryPnl } from "../models/historyPnl";
import * as fs from "fs";
import * as path from "path";

interface NewReport {
  start?: number;
  to?: number;
  transfers: any;
  totalBalance: number;
  pnl: number;
  pnlDaily: number;
  username: string | null;
  keyId: string;
  apiName: string;
  tgAccount: string | null;
  api: any;
}

// Настройки для Chart.js Canvas
const width = 800;
const height = 400;
const chartJSNodeCanvas = new ChartJSNodeCanvas({
  width,
  height,
  chartCallback: (ChartJS) => {
    ChartJS.defaults.font.size = 12;
  },
});

async function getReportsDataAsync(email: string | null, from: number, to: number): Promise<NewReport[]> {
  const apis = await User.aggregate([
    { $match: { email } },
    { $unwind: "$api" },
    {
      $project: {
        email: "$email",
        name: "$api.name",
        rev_id: "$api.rev_id",
        _id: "$api._id",
        key: "$api.key",
        botIds: "$api.botIds",
        market: "$api.market",
        isTransferHistoryAvailable: "$api.isTransferHistoryAvailable",
      },
    },
  ]);

  const reports: NewReport[] = [];

  const usernames: Array<UserName> = await getUserNamesAsync();

  const filter: any = {
    to: { $gte: from, $lte: to },
  };

  if (email != null) {
    filter.email = email;
  }

  const allApiPnlReports = await HistoryPnl.find(filter).lean();
  const allApiReports = await History.find(filter).lean();

  for (const api of apis) {
    const keyId = api._id?.valueOf() || null;
    const email: string | null = api.email;
    const { username = email, tgAccount = "" } = usernames.find((u) => u.email === email) || {};
    const apiReports = allApiPnlReports.filter((a) => a.keyId === keyId);

    reports.push(
      ...apiReports.map((r) => {
        console.log("r: ", r);
        const nonPnlDbInfo = allApiReports.find((n) => n.keyId === keyId && n.to === r.to);
        console.log("nonPnlDbInfo: ", nonPnlDbInfo);
        return {
          start: r.start,
          to: r.to,
          pnl: r.pnl || 0,
          pnlDaily: r.pnlDaily || 0,
          transfers: nonPnlDbInfo?.transfers || null,
          totalBalance: r.totalBalance || 0,
          username,
          keyId,
          apiName: api.name,
          tgAccount,
          api: {
            rev_id: api.rev_id,
            key: api.key,
            botIds: api.botIds,
            market: api.market,
            email,
            isTransferHistoryAvailable: api.isTransferHistoryAvailable,
          },
        };
      }),
    );
  }

  return reports;
}

function processReportsForCharts(reports: NewReport[], username?: string | null, apiName?: string | null) {
  // Фильтрация данных
  let filteredReports = reports;
  if (username && apiName) {
    filteredReports = reports.filter((report) => report.username === username && report.apiName === apiName);
  }

  // Сортировка по дате
  const sortedReports = filteredReports.sort((a, b) => {
    const dateA = a.to ? new Date(a.to).getTime() : 0;
    const dateB = b.to ? new Date(b.to).getTime() : 0;
    return dateA - dateB;
  });

  // Ограничение до 50 записей
  return sortedReports.slice(0, 50);
}

function createChartConfig(reports: NewReport[], dataField: keyof NewReport, label: string, color: string) {
  const labels = reports.map((report) => (report.to ? new Date(report.to!).toLocaleDateString("ru-RU") : "Неизвестно"));

  const data = reports.map((report) => {
    const value = report[dataField];
    return typeof value === "number" ? value : 0;
  });

  return {
    type: "line" as const,
    data: {
      labels,
      datasets: [
        {
          label,
          backgroundColor: `${color}33`,
          borderColor: color,
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          data,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: "top" as const,
          labels: {
            boxWidth: 20,
            font: {
              size: 12,
            },
          },
        },
        tooltip: {
          enabled: true,
          mode: "index" as const,
          intersect: false,
        },
      },
      scales: {
        x: {
          display: true,
          ticks: {
            font: {
              size: 11,
            },
            maxRotation: 45,
          },
        },
        y: {
          display: true,
          beginAtZero: false,
          ticks: {
            font: {
              size: 11,
            },
            callback: function (value: any) {
              return typeof value === "number" ? value.toFixed(2) : value;
            },
          },
        },
      },
    },
  };
}

function createAvailableBalanceChartConfig(reports: NewReport[], label: string, color: string) {
  const labels = reports.map((report) => (report.to ? new Date(report.to!).toLocaleDateString("ru-RU") : "Неизвестно"));

  const data = reports.map((report) => {
    console.log("report: ", report);
    const totalBalance = typeof report.totalBalance === "number" ? report.totalBalance : 0;
    console.log("totalBalance: ", totalBalance);
    const pnl = typeof report.pnl === "number" ? report.pnl : 0;
    console.log("pnl: ", pnl);
    console.log("totalBalance + pnl: ", totalBalance + pnl);
    return totalBalance + pnl;
  });

  return {
    type: "line" as const,
    data: {
      labels,
      datasets: [
        {
          label,
          backgroundColor: `${color}33`,
          borderColor: color,
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          data,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: "top" as const,
          labels: {
            boxWidth: 20,
            font: {
              size: 12,
            },
          },
        },
        tooltip: {
          enabled: true,
          mode: "index" as const,
          intersect: false,
        },
      },
      scales: {
        x: {
          display: true,
          ticks: {
            font: {
              size: 11,
            },
            maxRotation: 45,
          },
        },
        y: {
          display: true,
          beginAtZero: false,
          ticks: {
            font: {
              size: 11,
            },
            callback: function (value: any) {
              return typeof value === "number" ? value.toFixed(2) : value;
            },
          },
        },
      },
    },
  };
}

export async function generateCharts(req: RequestPost, res: ResponseGetter) {
  try {
    const { from, to, email, username, apiName } = req.body;

    if (from == null || to == null || email == null) {
      res.send({ status: false, errors: ["No period received"] });
      return;
    }

    const reports: NewReport[] = await getReportsDataAsync(email, from, to);

    if (!reports.length) {
      res.send({ status: false, errors: ["No data found"] });
      return;
    }

    // Обработка данных
    const processedReports = processReportsForCharts(reports, username, apiName);

    if (!processedReports.length) {
      res.send({ status: false, errors: ["No data after filtering"] });
      return;
    }

    // Создание конфигураций графиков
    const totalBalanceConfig = createChartConfig(
      processedReports,
      "totalBalance",
      "Total Balance",
      "rgb(75, 192, 192)",
    );

    const pnlDailyConfig = createChartConfig(processedReports, "pnlDaily", "PNL", "rgb(255, 99, 132)");

    const pnlConfig = createChartConfig(processedReports, "pnl", "unPNL", "rgb(54, 162, 235)");

    const availableBalanceConfig = createAvailableBalanceChartConfig(
      processedReports,
      `Balance ${apiName}`,
      "rgb(153, 102, 255)",
    );
    console.timeEnd("createChartConfig");

    // Генерация изображений
    const [totalBalanceImage, pnlDailyImage, pnlImage, availableBalanceImage] = await Promise.all([
      chartJSNodeCanvas.renderToBuffer(totalBalanceConfig),
      chartJSNodeCanvas.renderToBuffer(pnlDailyConfig),
      chartJSNodeCanvas.renderToBuffer(pnlConfig),
      chartJSNodeCanvas.renderToBuffer(availableBalanceConfig),
    ]);

    // Сохранение totalBalanceImage в файл для просмотра
    try {
      const chartsDir = path.join(process.cwd(), "charts");
      if (!fs.existsSync(chartsDir)) {
        fs.mkdirSync(chartsDir, { recursive: true });
      }

      const timestamp = Date.now();
      const filename = `total_balance_chart_${timestamp}.png`;
      const filepath = path.join(chartsDir, filename);

      fs.writeFileSync(filepath, totalBalanceImage as any);
      console.log(`Total balance chart saved to: ${filepath}`);
    } catch (saveError) {
      console.error("Error saving total balance chart:", saveError);
    }

    const data = {
      totalBalance: totalBalanceImage.toString("base64"),
      pnlDaily: pnlDailyImage.toString("base64"),
      pnl: pnlImage.toString("base64"),
      availableBalance: availableBalanceImage.toString("base64"),
      reportCount: processedReports.length,
      dateRange: {
        from: processedReports[0]?.to ? new Date(processedReports[0].to!).toLocaleDateString("ru-RU") : null,
        to: processedReports[processedReports.length - 1]?.to
          ? new Date(processedReports[processedReports.length - 1].to!).toLocaleDateString("ru-RU")
          : null,
      },
    };
    const result = {
      status: true,
      data,
    };
    console.log("result: ", Buffer.byteLength(JSON.stringify(result)));
    // Возврат в base64
    res.send(result);
  } catch (error) {
    console.error("Error generating charts:", error);
    res.status(500).send({
      status: false,
      errors: ["Internal server error while generating charts"],
    });
  }
}
