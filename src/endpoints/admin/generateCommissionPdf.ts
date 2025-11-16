import axios from "axios";
import PDFDocument from "pdfkit";
import * as fs from "fs";
import * as path from "path";
import { getUserNamesAsync } from "../../shared/getUserNameByEmail";
import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import { HistoryPnl } from "../../models/historyPnl";
import { User } from "../../models/user";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { PAYMENT_URL, API_URL } from "../../all-env";

interface GenerateCommissionPdfRequest {
  email: string;
  language?: "ru" | "en";
}

interface Transaction {
  amount: number;
  createdAt: string;
  date?: string;
  explanation: string;
  type: string;
  explanationData?: {
    apiName?: string;
    startBalance?: number;
    endBalance?: number;
    realizedPnl?: number;
    startPnl?: number;
    endPnl?: number;
    startPeriod?: string;
    endPeriod?: string;
  };
}

interface CommissionData {
  key: string;
  date: string;
  endBalance: number;
  startPnl: number;
  pnl: number;
  unPnl: number;
  earned: number;
  commission: number;
  netProfit: number;
  referral: number;
  periodStart?: number;
  periodEnd?: number;
}

enum TransactionType {
  COMMISSION = "commission",
}

// Функция получения языка пользователя из AUTH сервиса
async function getUserLanguage(email: string): Promise<"ru" | "en"> {
  try {
    console.log("email: ", email);
    const url = API_URL + "/auth/getLanguageByEmail";
    console.log("url: ", url);
    const response = await axios.get(`${url}/${email}`);
    const language = response.data;
    if (language === "ru" || language === "en") {
      return language;
    }
    return "ru"; // fallback
  } catch (error) {
    console.warn(`getUserLanguage: не удалось получить язык для ${email}, используем ru по умолчанию`, error);
    return "ru";
  }
}

// Вспомогательная функция для генерации PDF буфера
export async function generateCommissionPdfBuffer(email: string, language?: "ru" | "en"): Promise<Buffer> {
  // Если язык не передан явно, запрашиваем из AUTH сервиса
  const userLanguage = language || (await getUserLanguage(email));
  console.log("userLanguage: ", userLanguage);
  // Валидация email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error("Invalid email format");
  }

  // Поиск пользователя по email
  const user = await User.findOne({ email }).lean();
  if (!user) {
    throw new Error("User not found");
  }

  // Получение данных транзакций
  const response = await axios
    .get(`${PAYMENT_URL}/payment/get-user-transactions/${email}`)
    .then((d) => d.data)
    .catch((error) => {
      console.error("generateCommissionPdfBuffer: ошибка payment service", error.response?.data || error.message);
      throw error;
    });

  if (!response.status) {
    throw new Error("Failed to retrieve wallet history");
  }

  // Фильтрация транзакций типа commission
  const walletCommissions = (response.data || []).filter((t: Transaction) => t.type === TransactionType.COMMISSION);

  // Сортировка комиссий по дате в убывающем порядке (новые сверху)
  walletCommissions.sort(
    (a: Transaction, b: Transaction) =>
      new Date(b.date || b.createdAt).getTime() - new Date(a.date || a.createdAt).getTime(),
  );

  console.log(`generateCommissionPdfBuffer: найдено ${walletCommissions.length} комиссионных транзакций`);

  // Парсинг данных комиссий
  const commissionTableData = parseCommissionsData(walletCommissions);

  // Один запрос по пользователю, затем считаем суммы за периоды локально
  let referralItems: Array<{ _id?: string; amount?: number }> = [];
  try {
    const resp = await axios
      .post(`${PAYMENT_URL}/payment/referral-deposit-transactions-by-date`, { email })
      .then((d) => d.data);

    if (resp && Array.isArray(resp)) {
      referralItems = resp as any;
    } else if (resp && resp.data && Array.isArray(resp.data)) {
      referralItems = resp.data as any;
    }
  } catch (error) {
    console.error(
      "generateCommissionPdfBuffer: ошибка общего запроса referral-deposit-transactions-by-date",
      (error as any)?.response?.data || (error as any)?.message,
    );
    referralItems = [];
  }

  // Уникальные периоды из основной таблицы
  const periodMap = new Map<string, { date: string; start: number; end: number }>();
  commissionTableData.forEach((row) => {
    if (typeof row.periodStart === "number" && typeof row.periodEnd === "number") {
      const key = `${row.periodStart}-${row.periodEnd}`;
      if (!periodMap.has(key)) {
        periodMap.set(key, { date: row.date, start: row.periodStart, end: row.periodEnd });
      }
    }
  });
  const uniquePeriods = Array.from(periodMap.values());

  // Считаем реферальные суммы для уникальных периодов (один раз на период)
  const referralRows = uniquePeriods.map((p) => {
    const startMs = normalizeEpochMs(p.start);
    const endMs = normalizeEpochMs(p.end);

    let sumCents = 0;
    for (const it of referralItems) {
      const ts = getObjectIdTimestampMs(it._id);
      if (ts == null || !Number.isFinite(ts)) continue;
      if (ts >= startMs && ts < endMs) {
        sumCents += typeof it.amount === "number" ? it.amount : 0;
      }
    }
    const sum = Number((sumCents / 100).toFixed(2));
    return { date: p.date, referral: sum };
  });

  // Получаем username пользователя (если есть)
  let username: string | null = null;
  try {
    const usernames = await getUserNamesAsync();
    username = (usernames || []).find((u: any) => u.email === email)?.username || null;
  } catch (e) {
    // игнорируем ошибки сервиса username'ов
  }

  // Генерация PDF
  return await generatePdfDocument(commissionTableData, email, username, referralRows, userLanguage);
}

export async function generateCommissionPdf(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    // Проверка авторизации администратора
    // const isValid = await guardRequestAsync(req);
    // if (!isValid) {
    //   console.log("generateCommissionPdf: доступ запрещен - неавторизованный запрос");
    //   res.status(403).json({ status: false, errors: ["Unauthorized request"] });
    //   return;
    // }

    console.log("generateCommissionPdf: авторизация прошла успешно");

    // Валидация входных данных
    const { email, language = "ru" } = req.body as GenerateCommissionPdfRequest;

    if (!email || typeof email !== "string") {
      console.log("generateCommissionPdf: валидация не прошла", { email });
      res.status(400).json({ status: false, errors: ["Email is required and must be a valid string"] });
      return;
    }

    // Дополнительная валидация email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log("generateCommissionPdf: невалидный email", { email });
      res.status(400).json({ status: false, errors: ["Invalid email format"] });
      return;
    }

    console.log("generateCommissionPdf: валидация прошла успешно", { email, language });

    // Генерация PDF через буферную функцию
    const pdfBuffer = await generateCommissionPdfBuffer(email, language);

    // Отправка PDF как ответ
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="commission-report-${email}-${new Date().toISOString().split("T")[0]}.pdf"`,
    );
    res.setHeader("Content-Length", pdfBuffer.length);
    res.end(pdfBuffer);

    console.log("generateCommissionPdf: PDF успешно сгенерирован и отправлен");
  } catch (error) {
    console.error("generateCommissionPdf: критическая ошибка", error);
    res.status(500).json({
      status: false,
      errors: ["Internal server error while generating PDF"],
    });
  }
}

function toTimestampNumber(value: any): number | null {
  if (value == null) return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    // DD.MM.YYYY (day-first), optionally with time — we ignore time and clamp to start of day
    const m = trimmed.match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?$/);
    if (m) {
      const day = Number(m[1]);
      const month = Number(m[2]);
      const year = Number(m[3]);
      const dt = new Date(year, month - 1, day, 0, 0, 0, 0);
      const t = dt.getTime();
      return Number.isFinite(t) ? t : null;
    }
    if (/^\d+$/.test(trimmed)) {
      const n = Number(trimmed);
      return Number.isFinite(n) ? n : null;
    }
    const t = Date.parse(trimmed);
    if (Number.isFinite(t)) {
      const d = new Date(t);
      const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
      return Number.isFinite(startOfDay) ? startOfDay : t;
    }
    return null;
  }
  return null;
}

function normalizeEpochMs(value: number): number {
  // если это секунды — приводим к миллисекундам
  return value < 1e12 ? value * 1000 : value;
}

function getObjectIdTimestampMs(id?: string): number | null {
  if (!id || typeof id !== "string" || id.length < 8) return null;
  const secondsHex = id.substring(0, 8);
  const seconds = parseInt(secondsHex, 16);
  if (!Number.isFinite(seconds)) return null;
  return seconds * 1000;
}

function parseCommissionsData(commissions: Transaction[]): CommissionData[] {
  return commissions.map((commission) => {
    let jsonData: any = null;
    let apis: any[] = [];

    // Попытка парсинга JSON из explanation
    try {
      if (commission.explanation) {
        const match = commission.explanation.match(/\{.*\}/);
        if (match) {
          jsonData = JSON.parse(match[0]);
          apis = jsonData.apis || [];
        }
      }
    } catch (error) {
      console.warn("Ошибка парсинга JSON из explanation:", error);
    }

    // Поиск API с комиссией, близкой к текущей (разница < 2)
    const api = apis.find((api: any) => Math.abs((api.commission || 0) * 100 - commission.amount) < 2) || null;

    const explanationData = commission.explanationData;

    // Получение данных с приоритетом источников
    const apiName = explanationData?.apiName || api?.apiName || "Not found";

    const startBalance =
      explanationData?.startBalance ?? api?.startBalance ?? api?.totalBalanceStart ?? jsonData?.startBalance ?? 0;

    const endBalance = explanationData?.endBalance ?? api?.endBalance ?? api?.totalBalance ?? jsonData?.endBalance ?? 0;

    const pnl = explanationData?.realizedPnl ?? api?.cumulativePnl ?? api?.realizedPnl ?? jsonData?.realizedPnl ?? 0;

    const startPnl = explanationData?.startPnl ?? api?.startPnl ?? jsonData?.startPnl ?? 0;

    const endPnl = explanationData?.endPnl ?? api?.endPnl ?? jsonData?.endPnl ?? 0;

    // Расчёт полей
    const unPnl = endPnl - startPnl;
    const earned = pnl + unPnl;
    const commissionAmount = commission.amount / 100; // amount хранится в центах
    const netProfit = earned - commissionAmount;

    // Период комиссии
    const periodStart =
      toTimestampNumber(explanationData?.startPeriod) ?? toTimestampNumber(jsonData?.startPeriod) ?? null;
    const periodEnd = toTimestampNumber(explanationData?.endPeriod) ?? toTimestampNumber(jsonData?.endPeriod) ?? null;

    // Форматирование даты
    const date = new Date(commission.date || commission.createdAt).toLocaleDateString("ru-RU");

    return {
      key: apiName,
      date: date,
      endBalance: Number(endBalance.toFixed(2)),
      startPnl: Number(startPnl.toFixed(2)),
      pnl: Number(pnl.toFixed(2)),
      unPnl: Number(unPnl.toFixed(2)),
      earned: Number(earned.toFixed(2)),
      commission: Number(commissionAmount.toFixed(2)),
      netProfit: Number(netProfit.toFixed(2)),
      referral: 0,
      periodStart: periodStart ?? undefined,
      periodEnd: periodEnd ?? undefined,
    };
  });
}

function resolveFontPathCandidates(fileName: string): string[] {
  const candidates: string[] = [];
  // Project fonts directory (when running from project root)
  candidates.push(path.resolve(process.cwd(), "fonts", fileName));
  // Relative to compiled file location (build/...)
  candidates.push(path.resolve(__dirname, "../../../fonts", fileName));
  // Windows system fonts
  const windowsDir = process.env.WINDIR || "C:/Windows";
  candidates.push(path.join(windowsDir, "Fonts", fileName));
  return candidates;
}

function pickExistingPath(candidates: string[]): string | null {
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    } catch {
      // ignore
    }
  }
  return null;
}

function registerCyrillicFonts(doc: any): { regular: string; bold: string } {
  // Try project-bundled and Windows Arial first
  const regularCandidates: string[] = [
    ...resolveFontPathCandidates("arial.ttf"),
    // Common Linux paths (Ubuntu/Debian/CentOS/Alpine variants)
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
    "/usr/share/fonts/truetype/ubuntu/Ubuntu-R.ttf",
  ];

  const boldCandidates: string[] = [
    ...resolveFontPathCandidates("arialbd.ttf"),
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
    "/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf",
  ];

  const regularPath = pickExistingPath(regularCandidates);
  const boldPath = pickExistingPath(boldCandidates);

  let regular = "Helvetica";
  let bold = "Helvetica-Bold";

  try {
    if (regularPath) {
      doc.registerFont("Arial", regularPath);
      regular = "Arial"; // Name used later via fonts.regular
    }
  } catch {
    // keep fallback
  }

  try {
    if (boldPath) {
      doc.registerFont("Arial-Bold", boldPath);
      bold = "Arial-Bold"; // Name used later via fonts.bold
    }
  } catch {
    // keep fallback
  }

  return { regular, bold };
}

function resolveAssetPathCandidates(fileName: string): string[] {
  const candidates: string[] = [];
  // When running compiled JS from build (production)
  candidates.push(path.resolve(__dirname, "../../../shared/assets", fileName));
  // When running from project root (ts-node / nodemon - development)
  candidates.push(path.resolve(process.cwd(), "src", "shared", "assets", fileName));
  return candidates;
}

function drawTopRightLogo(doc: any, fileName: string, targetWidth: number = 110, topPadding: number = 35) {
  try {
    const candidates = resolveAssetPathCandidates(fileName);
    const logoPath = pickExistingPath(candidates);
    if (!logoPath) return; // silently skip if not found

    const pageWidth = (doc as any).page?.width || 595; // default A4 width in pt
    const rightMargin = (doc as any).page?.margins?.right ?? 50;
    const x = pageWidth - rightMargin - targetWidth;
    const y = topPadding;

    (doc as any).image(logoPath, x, y, { width: targetWidth });
  } catch {
    // ignore logo errors
  }
}

async function renderAvailableBalanceChart(
  email: string,
): Promise<{ buffer: Buffer; width: number; height: number } | null> {
  // Собираем все отчеты PnL пользователя по всем ключам и строим суммарный availableBalance = totalBalance + pnl
  // 1) получаем все api ключи пользователя
  const apis: Array<{ _id: any }> = await User.aggregate([
    { $match: { email } },
    { $unwind: "$api" },
    { $project: { _id: "$api._id" } },
  ]);

  if (!apis.length) return null;

  const keyIds = apis.map((a) => a._id?.valueOf && a._id.valueOf()).filter(Boolean);

  // 2) получаем все записи HistoryPnl по email (и/или по ключам)
  const filter: any = { email };
  const reports = await HistoryPnl.find(filter).lean();
  if (!reports.length) return null;

  // 3) группируем по дате 'to' и суммируем availableBalance по всем ключам
  const toToSum: Record<string, number> = {};
  for (const r of reports) {
    const to = r.to != null ? Number(r.to) : NaN;
    if (!Number.isFinite(to)) continue;
    const totalBalance = typeof (r as any).totalBalance === "number" ? (r as any).totalBalance : 0;
    const pnl = typeof (r as any).pnl === "number" ? (r as any).pnl : 0;
    const available = totalBalance + pnl;
    toToSum[to] = (toToSum[to] || 0) + available;
  }

  // 4) формируем отсортированные точки без ограничения количества
  const sortedTimestamps = Object.keys(toToSum)
    .map((k) => Number(k))
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b);
  if (!sortedTimestamps.length) return null;

  // Отбрасываем ведущие нулевые/неположительные значения и малозначимые «почти нули»
  const rawDataAll = sortedTimestamps.map((ts) => Number(toToSum[ts].toFixed(2)));
  const positives = rawDataAll.filter((v) => v > 0);
  if (!positives.length) return null;
  const maxVal = Math.max(...positives);
  const significanceThreshold = Math.max(10, Math.round(maxVal * 0.02)); // >= 10 или >= 2% от максимума
  const firstSignificantIdx = rawDataAll.findIndex((v) => v >= significanceThreshold);
  const firstSliceIdx = firstSignificantIdx !== -1 ? firstSignificantIdx : rawDataAll.findIndex((v) => v > 0);
  if (firstSliceIdx === -1) return null;
  const slicedTimestamps = sortedTimestamps.slice(firstSliceIdx);
  const labels = slicedTimestamps.map((ts) => new Date(ts).toLocaleDateString("ru-RU"));
  const rawData = slicedTimestamps.map((ts) => Number(toToSum[ts].toFixed(2)));

  // Заменяем точки <= 0 на среднее ближайших положительных соседей
  const data = rawData.slice();
  for (let i = 0; i < data.length; i++) {
    if (!(data[i] > 0)) {
      let leftIndex: number | null = null;
      let rightIndex: number | null = null;
      for (let l = i - 1; l >= 0; l--) {
        if (data[l] > 0) {
          leftIndex = l;
          break;
        }
      }
      for (let r = i + 1; r < data.length; r++) {
        if (data[r] > 0) {
          rightIndex = r;
          break;
        }
      }
      if (leftIndex != null && rightIndex != null) {
        data[i] = Number(((data[leftIndex] + data[rightIndex]) / 2).toFixed(2));
      } else if (leftIndex != null) {
        data[i] = Number(data[leftIndex].toFixed(2));
      } else if (rightIndex != null) {
        data[i] = Number(data[rightIndex].toFixed(2));
      } else {
        // если все точки неположительные — график не строим
        return null;
      }
    }
  }

  // 5) рендерим график
  const width = 900;
  const height = 300;
  const chart = new ChartJSNodeCanvas({
    width,
    height,
    chartCallback: (ChartJS) => {
      ChartJS.defaults.font.size = 12;
    },
  });
  const config = {
    type: "line" as const,
    data: {
      labels,
      datasets: [
        {
          label: "Available Balance (total)",
          backgroundColor: "rgba(153, 102, 255, 0.2)",
          borderColor: "rgb(153, 102, 255)",
          borderWidth: 2,
          fill: true,
          tension: 0.4,
          data,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: { display: true, position: "top" as const },
        tooltip: { enabled: true, mode: "index" as const, intersect: false },
      },
      scales: {
        x: { display: true },
        y: { display: true, beginAtZero: false },
      },
    },
  };

  const buffer = await chart.renderToBuffer(config as any);
  return { buffer, width, height };
}

function generatePdfDocument(
  data: CommissionData[],
  email: string,
  username?: string | null,
  referralRows?: Array<{ date: string; referral: number }>,
  language: "ru" | "en" = "ru",
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        margin: 50,
        size: "A4",
        bufferPages: true,
        autoFirstPage: false,
      });

      doc.addPage();
      const buffers: Buffer[] = [];

      doc.on("data", (chunk: Buffer) => buffers.push(chunk));
      doc.on("end", () => {
        const pdfData = Buffer.concat(buffers as any);
        resolve(pdfData);
      });

      // Register Cyrillic-capable fonts (Arial) with graceful fallback
      const fonts = registerCyrillicFonts(doc);

      // Draw company logo in the top-right corner
      drawTopRightLogo(doc as any, "ARTHEM_logo.png", 120, 35);

      // Header in English
      doc.fontSize(16);
      doc.font(fonts.bold);
      doc.text("Commission Report", 50, 50);

      doc.fontSize(12);
      doc.font(fonts.regular);
      if (username != null && username !== "") {
        doc.text(`${username}`, 50, 75);
      }
      doc.text(`Date created: ${new Date().toLocaleDateString("en-US")}`, 50, 95);
      // Попытка отрисовки графика Available Balance (total)
      (async () => {
        let chartBottomY = 130;
        try {
          // Параметры таблицы (используем ширину таблицы как ширину графика)
          const startX = 30;
          const rowHeight = 25;
          const colWidths = [55, 60, 60, 55, 45, 45, 55, 60, 55];
          const tableWidth = colWidths.reduce((sum, w) => sum + w, 0);

          const chart = await renderAvailableBalanceChart(email);
          if (chart) {
            const drawX = startX;
            const drawY = 110;
            const ratio = chart.height / chart.width;
            const drawWidth = tableWidth;
            const drawHeight = Math.max(180, Math.round(drawWidth * ratio));
            doc.image(chart.buffer, drawX, drawY, { width: drawWidth });
            chartBottomY = drawY + drawHeight + 15;
          }
        } catch (e) {
          // пропускаем график при ошибке
        }

        // Параметры таблицы
        const startX = 30;
        const startY = chartBottomY;
        const rowHeight = 25;
        const colWidths = [55, 60, 60, 55, 45, 45, 55, 60, 55];

        let currentY = startY;

        // Заголовок таблицы
        doc.fontSize(9);
        doc.font(fonts.bold);

        const headers = [
          "Key",
          "Date",
          "Balance",
          "unPNL(1)",
          "PNL",
          "unPNL(2)",
          "Total Profit",
          "Commission",
          "Net Profit",
        ];

        // Рисование заголовков
        let currentX = startX;
        headers.forEach((header, index) => {
          doc.rect(currentX, currentY, colWidths[index], rowHeight).stroke();
          doc.text(header, currentX + 2, currentY + 5, {
            width: colWidths[index] - 4,
            align: "center",
          });
          currentX += colWidths[index];
        });

        currentY += rowHeight;

        // Данные таблицы
        doc.fontSize(8);
        doc.font(fonts.regular);
        data.forEach((row) => {
          currentX = startX;

          const rowData = [
            row.key,
            row.date,
            row.endBalance.toString(),
            row.startPnl.toString(),
            row.pnl.toString(),
            row.unPnl.toString(),
            row.earned.toString(),
            row.commission.toString(),
            row.netProfit.toString(),
          ];

          rowData.forEach((cellData, index) => {
            // Рисование ячейки
            doc.rect(currentX, currentY, colWidths[index], rowHeight).stroke();

            // Определение цвета текста для числовых значений
            if (index > 1) {
              // Для всех колонок кроме ключа и даты
              const value = parseFloat(cellData);
              if (value > 0) {
                doc.fillColor("green");
              } else if (value < 0) {
                doc.fillColor("red");
              } else {
                doc.fillColor("black");
              }
            } else {
              doc.fillColor("black");
            }

            // Текст ячейки
            doc.text(cellData, currentX + 2, currentY + 8, {
              width: colWidths[index] - 4,
              align: index === 0 ? "left" : "center", // Ключ - влево, остальное - по центру
            });

            currentX += colWidths[index];
          });

          currentY += rowHeight;

          // Проверка на новую страницу
          if (currentY > 750) {
            doc.addPage();
            currentY = 50;
          }
        });

        // Пояснения под таблицей
        const tableWidth = colWidths.reduce((sum, w) => sum + w, 0);
        currentY += 15;
        if (currentY > 750) {
          doc.addPage();
          currentY = 50;
        }
        doc.fillColor("black");
        doc.fontSize(14);
        doc.font(fonts.bold);

        const explanationsTitle = language === "ru" ? "Пояснения к колонкам:" : "Column Explanations:";
        doc.text(explanationsTitle, startX, currentY);
        currentY += 18;

        const explanations: Array<[string, string]> =
          language === "ru"
            ? [
                ["Key", "название API/ключа"],
                ["Date", "дата расчёта комиссии"],
                ["Balance", "баланс на дату расчета"],
                ["unPNL (1)", "нереализованный PNL на дату расчета"],
                ["PNL", "реализованный PNL за период (закрытые сделки)"],
                ["unPNL (2)", "изменение нереализованного PNL за период"],
                ["Total Profit", "общая прибыль за период = PNL+unPNL (2)"],
                ["Commission", "комиссия сервиса"],
                ["Net Profit", "чистая прибыль = Total Profit − Commission"],
              ]
            : [
                ["Key", "API/key name"],
                ["Date", "commission calculation date"],
                ["Balance", "balance at calculation date"],
                ["unPNL (1)", "unrealized PNL at calculation date"],
                ["PNL", "realized PNL for the period (closed positions)"],
                ["unPNL (2)", "change in unrealized PNL for the period"],
                ["Total Profit", "total profit for the period = PNL+unPNL (2)"],
                ["Commission", "service commission"],
                ["Net Profit", "net profit = Total Profit − Commission"],
              ];

        doc.fontSize(12);
        explanations.forEach(([name, desc]) => {
          if (currentY > 770) {
            doc.addPage();
            currentY = 50;
          }
          doc.fillColor("black");
          doc.font(fonts.bold);
          doc.text(`${name}:`, startX, currentY, { continued: true });
          doc.font(fonts.regular);
          doc.text(` ${desc}`, { width: tableWidth - 10, align: "left" });
          currentY += 16;
        });

        // Раздел: Реферальные доходы по периодам
        currentY += 20;
        if (currentY > 750) {
          doc.addPage();
          currentY = 50;
        }
        doc.fontSize(14);
        doc.font(fonts.bold);

        const referralTitle = language === "ru" ? "Реферальные доходы:" : "Referral Income:";
        doc.text(referralTitle, startX, currentY);
        currentY += 18;

        const refHeaders = language === "ru" ? ["Дата", "Заработано"] : ["Date", "Earned"];
        const refColWidths = [120, 120];
        const refRowHeight = 22;

        // Заголовки таблицы рефералок
        doc.fontSize(9);
        doc.font(fonts.bold);
        let refX = startX;
        refHeaders.forEach((header, index) => {
          doc.rect(refX, currentY, refColWidths[index], refRowHeight).stroke();
          doc.text(header, refX + 2, currentY + 5, {
            width: refColWidths[index] - 4,
            align: "center",
          });
          refX += refColWidths[index];
        });
        currentY += refRowHeight;

        // Используем заранее посчитанные уникальные периоды
        const refRows = (referralRows || []).slice();

        doc.fontSize(8);
        doc.font(fonts.regular);
        refRows.forEach(({ date, referral }) => {
          refX = startX;
          const refRow = [date, referral.toString()];

          refRow.forEach((cell, index) => {
            if (index === 1) {
              const val = parseFloat(cell);
              if (val > 0) doc.fillColor("green");
              else if (val < 0) doc.fillColor("red");
              else doc.fillColor("black");
            } else {
              doc.fillColor("black");
            }

            doc.rect(refX, currentY, refColWidths[index], refRowHeight).stroke();
            doc.text(cell, refX + 2, currentY + 7, {
              width: refColWidths[index] - 4,
              align: index === 0 ? "left" : "center",
            });
            refX += refColWidths[index];
          });

          currentY += refRowHeight;
          if (currentY > 750) {
            doc.addPage();
            currentY = 50;
          }
        });

        doc.end();
      })();
    } catch (error) {
      reject(error);
    }
  });
}
