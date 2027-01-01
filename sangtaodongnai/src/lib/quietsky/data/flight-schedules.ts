import type { FlightOperationType, FlightSchedule } from "../types";

export const DEFAULT_FLIGHT_SCHEDULE_DATE = "2026-12-31";

interface FlightTemplate {
  id: string;
  flightCode: string;
  airline: "Hãng A" | "Hãng B";
  timeOfDay: string; // HH:mm:ss
  operationType: FlightOperationType;
  affectedAreaIds: string[];
  affectedAreaNames: string[];
}

const FLIGHT_TEMPLATES: readonly FlightTemplate[] = [
  {
    id: "FL-01",
    flightCode: "QS-A101",
    airline: "Hãng A",
    timeOfDay: "06:15:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01", "ST-LT-04"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)", "Xã Cẩm Đường (Khu hỗn hợp)"]
  },
  {
    id: "FL-02",
    flightCode: "QS-B201",
    airline: "Hãng B",
    timeOfDay: "06:45:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)"]
  },
  {
    id: "FL-03",
    flightCode: "QS-A102",
    airline: "Hãng A",
    timeOfDay: "07:10:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01", "ST-LT-02"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)", "Khu tái định cư Lộc An – Bình Sơn"]
  },
  {
    id: "FL-04",
    flightCode: "QS-B202",
    airline: "Hãng B",
    timeOfDay: "07:35:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03", "ST-LT-02"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)", "Khu tái định cư Lộc An – Bình Sơn"]
  },
  {
    id: "FL-05",
    flightCode: "QS-A103",
    airline: "Hãng A",
    timeOfDay: "07:55:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)"]
  },
  {
    id: "FL-06",
    flightCode: "QS-B203",
    airline: "Hãng B",
    timeOfDay: "08:15:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01", "ST-LT-04"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)", "Xã Cẩm Đường (Khu hỗn hợp)"]
  },
  {
    id: "FL-07",
    flightCode: "QS-A104",
    airline: "Hãng A",
    timeOfDay: "08:40:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)"]
  },
  {
    id: "FL-08",
    flightCode: "QS-B204",
    airline: "Hãng B",
    timeOfDay: "09:20:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-02", "ST-LT-03"],
    affectedAreaNames: ["Khu tái định cư Lộc An – Bình Sơn", "Xã Long An (Hành lang tiếp cận giả định)"]
  },
  {
    id: "FL-09",
    flightCode: "QS-A105",
    airline: "Hãng A",
    timeOfDay: "09:50:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-04"],
    affectedAreaNames: ["Xã Cẩm Đường (Khu hỗn hợp)"]
  },
  {
    id: "FL-10",
    flightCode: "QS-A106",
    airline: "Hãng A",
    timeOfDay: "10:30:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)"]
  },
  {
    id: "FL-11",
    flightCode: "QS-B205",
    airline: "Hãng B",
    timeOfDay: "11:25:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)"]
  },
  {
    id: "FL-12",
    flightCode: "QS-A107",
    airline: "Hãng A",
    timeOfDay: "12:40:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03", "ST-LT-04"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)", "Xã Cẩm Đường (Khu hỗn hợp)"]
  },
  {
    id: "FL-13",
    flightCode: "QS-B206",
    airline: "Hãng B",
    timeOfDay: "13:35:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-02"],
    affectedAreaNames: ["Khu tái định cư Lộc An – Bình Sơn"]
  },
  {
    id: "FL-14",
    flightCode: "QS-A108",
    airline: "Hãng A",
    timeOfDay: "14:20:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)"]
  },
  {
    id: "FL-15",
    flightCode: "QS-B207",
    airline: "Hãng B",
    timeOfDay: "15:15:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01", "ST-LT-04"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)", "Xã Cẩm Đường (Khu hỗn hợp)"]
  },
  {
    id: "FL-16",
    flightCode: "QS-A109",
    airline: "Hãng A",
    timeOfDay: "16:10:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-02", "ST-LT-03"],
    affectedAreaNames: ["Khu tái định cư Lộc An – Bình Sơn", "Xã Long An (Hành lang tiếp cận giả định)"]
  },
  {
    id: "FL-17",
    flightCode: "QS-B208",
    airline: "Hãng B",
    timeOfDay: "16:45:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)"]
  },
  {
    id: "FL-18",
    flightCode: "QS-A110",
    airline: "Hãng A",
    timeOfDay: "17:05:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01", "ST-LT-02"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)", "Khu tái định cư Lộc An – Bình Sơn"]
  },
  {
    id: "FL-19",
    flightCode: "QS-B209",
    airline: "Hãng B",
    timeOfDay: "17:30:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)"]
  },
  {
    id: "FL-20",
    flightCode: "QS-A111",
    airline: "Hãng A",
    timeOfDay: "17:50:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-04"],
    affectedAreaNames: ["Xã Cẩm Đường (Khu hỗn hợp)"]
  },
  {
    id: "FL-21",
    flightCode: "QS-B210",
    airline: "Hãng B",
    timeOfDay: "18:15:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03", "ST-LT-02"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)", "Khu tái định cư Lộc An – Bình Sơn"]
  },
  {
    id: "FL-22",
    flightCode: "QS-A112",
    airline: "Hãng A",
    timeOfDay: "18:45:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)"]
  },
  {
    id: "FL-23",
    flightCode: "QS-B211",
    airline: "Hãng B",
    timeOfDay: "19:20:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)"]
  },
  {
    id: "FL-24",
    flightCode: "QS-A113",
    airline: "Hãng A",
    timeOfDay: "20:10:00",
    operationType: "departure",
    affectedAreaIds: ["ST-LT-01", "ST-LT-04"],
    affectedAreaNames: ["Xã Bình Sơn (Khu dân cư)", "Xã Cẩm Đường (Khu hỗn hợp)"]
  },
  {
    id: "FL-25",
    flightCode: "QS-B212",
    airline: "Hãng B",
    timeOfDay: "21:05:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-03"],
    affectedAreaNames: ["Xã Long An (Hành lang tiếp cận giả định)"]
  },
  {
    id: "FL-26",
    flightCode: "QS-A114",
    airline: "Hãng A",
    timeOfDay: "22:15:00",
    operationType: "arrival",
    affectedAreaIds: ["ST-LT-02", "ST-LT-03"],
    affectedAreaNames: ["Khu tái định cư Lộc An – Bình Sơn", "Xã Long An (Hành lang tiếp cận giả định)"]
  }
];

/**
 * Sinh 26 chuyến bay giả lập cho một ngày được chọn (định dạng YYYY-MM-DD, giờ Việt Nam +07:00).
 * Giúp trang Lịch bay hiển thị được các ngày trong tháng 01/2027 trở đi mà không đổi ngày ngầm.
 */
export function generateSimulatedFlightSchedules(
  referenceDate: string = DEFAULT_FLIGHT_SCHEDULE_DATE
): FlightSchedule[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(referenceDate) || Number.isNaN(Date.parse(`${referenceDate}T00:00:00+07:00`))) {
    throw new RangeError(
      `Ngày tham chiếu lịch bay phải có định dạng YYYY-MM-DD hợp lệ (nhận được: "${referenceDate}").`
    );
  }

  return FLIGHT_TEMPLATES.map((tpl) => ({
    id: tpl.id,
    flightCode: tpl.flightCode,
    airline: tpl.airline,
    scheduledTime: `${referenceDate}T${tpl.timeOfDay}+07:00`,
    operationType: tpl.operationType,
    affectedAreaIds: [...tpl.affectedAreaIds],
    affectedAreaNames: [...tpl.affectedAreaNames],
    dataSource: "simulated"
  }));
}

/**
 * Lịch bay mô phỏng cố định ngày 31/12/2026 (26 chuyến) để kiểm thử tái lập.
 */
export const SIMULATED_FLIGHT_SCHEDULES: readonly FlightSchedule[] =
  generateSimulatedFlightSchedules(DEFAULT_FLIGHT_SCHEDULE_DATE);
