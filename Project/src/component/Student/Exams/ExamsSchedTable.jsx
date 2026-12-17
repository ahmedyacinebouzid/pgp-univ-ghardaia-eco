import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getArabicDayName, timeSlots } from "../../../utils/Informations";
import {
  UpdatClasses,
  UpdatLoading,
} from "../../../context/slices/generalinfoSlice";
import { GetAllClasses } from "../../../utils/DataBaseInter";

const ExamsSchedTable = ({ schedule, printingfor }) => {
  const dispatch = useDispatch();
  const Classes = useSelector((state) => state.generalInfo.Classes);
  const CurretSemYearExamsProg = useSelector(
    (state) => state.generalInfo.CurretSemYearExamsProg
  );
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  useEffect(() => {
    if (Classes.length === 0) {
      loadClasses();
    }
  }, []);

  const loadClasses = async () => {
    dispatch(UpdatLoading(true));
    const res = await GetAllClasses();
    if (res) dispatch(UpdatClasses(res));
    setTimeout(() => dispatch(UpdatLoading(false)), 1500);
  };

  // 🔹 Merge classes
  const mergedClasses = (Classes || []).flatMap((obj) =>
    (obj.list || []).map((cls) => ({ ...cls, id: obj.id }))
  );

  const findclassname = (id, actname) =>
    mergedClasses.find((e) => e.id === id && e.actualName === actname);

  // 🔹 Unique sorted dates (increasing order)
  const uniqueDates = [...new Set(schedule.map((s) => s.date))]
    .filter((d) => d)
    .sort((a, b) => new Date(a) - new Date(b));

  // 🔹 Print
  const handlePrint = () => {
    const printContent = document.getElementById("print-area").innerHTML;
    const printWindow = window.open("", "_blank");
    printWindow.document.open();
    printWindow.document.write(`
      <html dir="rtl">
        <head>
          <title>طباعة الجدول</title>
          <style>
            @page { size: A4; margin: 10mm; }
            body {
              font-family: "Noto Kufi Arabic", sans-serif;
              direction: rtl;
              text-align: right;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              text-align: center;
              font-size: 10px;
              border: 1px solid #000;
            }
            th, td {
              border: 1px solid #000;
              padding: 6px;
            }
            thead {
              background-color: #f0f0f0;
              font-weight: bold;
            }
          </style>
        </head>
        <body>${printContent}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
    printWindow.close();
  };

  return (
    <div className="p-3" dir="rtl">
      {/* <button
        onClick={handlePrint}
        className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg shadow-md print:hidden"
      >
        طباعة الجدول
      </button> */}

      <div id="print-area" className="mt-4">
        <div className="text-right mb-4 leading-relaxed">
          <p className="text-lg font-bold text-gray-800">
            الجدول الزمني للاختبارات
          </p>
          {/* <p className="text-sm text-gray-700">المستوى: {Filter.grade}</p>
          <p className="text-sm text-gray-700">التخصص: {Filter.speciality}</p>
          <p className="text-sm text-gray-700">الفوج: {Filter.section}</p> */}
          <p className="text-sm text-gray-700">
            {CurrentSem === "s1" ? "الفصل الأول" : "الفصل الثاني"}
          </p>
        </div>

        <table className="min-w-full border text-sm text-center">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2 border border-gray-400">التاريخ / اليوم</th>
              <th className="p-2 border border-gray-400">التوقيت</th>
              <th className="p-2 border border-gray-400">المادة</th>
              {/* {printingfor === "admin" && (
                <th className="p-2 border border-gray-400">
                  الأساتذة المشرفون
                </th>
              )} */}
              <th className="p-2 border border-gray-400">القاعة</th>
            </tr>
          </thead>
          <tbody>
            {uniqueDates.map((date) => {
              const dayName =
                schedule.find((s) => s.date === date)?.day || "غير محدد";
              const arabicDay = getArabicDayName(dayName);

              // 🔹 Sort slots by increasing time
              const daySlots = schedule
                .filter((s) => s.date === date && s.subjectname)
                .sort(
                  (a, b) =>
                    timeSlots.indexOf(a.time) - timeSlots.indexOf(b.time)
                );

              if (daySlots.length === 0) return null;

              return (
                <React.Fragment key={date}>
                  {daySlots.map((slot, index) => {
                    const classInfo = findclassname(
                      slot.classdocid,
                      slot.classroom
                    );
                    return (
                      <tr key={slot.time} className="border border-gray-300">
                        {index === 0 && (
                          <td
                            rowSpan={daySlots.length}
                            className="font-semibold bg-gray-50 border border-gray-400"
                          >
                            <div>{date}</div>
                            <div className="text-gray-500 text-xs">
                              {arabicDay}
                            </div>
                          </td>
                        )}
                        <td className="border border-gray-400 p-2">
                          {slot.time}
                        </td>
                        <td className="border border-gray-400 p-2">
                          {slot.subjectname}
                        </td>
                        {/* {printingfor === "admin" && (
                          <td className="border border-gray-400 p-2">
                            {slot.teachers.length > 0
                              ? slot.teachers.map((t, i) => (
                                  <div key={i}>{t.teacher}</div>
                                ))
                              : "غير محدد"}
                          </td>
                        )} */}
                        <td className="border border-gray-400 p-2">
                          {slot.classrooms.map((e) => {
                            let classInfo = findclassname(
                              e.classdocid,
                              e.classroom
                            );
                            return (
                              <p>
                                {classInfo ? (
                                  classInfo.Displayname
                                ) : (
                                  <span className="text-red-500 italic">
                                    لم تُحدد القاعة
                                  </span>
                                )}
                              </p>
                            );
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <style>
        {`
          @media print {
            .print\\:hidden { display: none !important; }
            table { font-size: 10px; }
            th, td { padding: 4px; }
          }
        `}
      </style>
    </div>
  );
};

export default ExamsSchedTable;
