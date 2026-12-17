import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatClasses,
  UpdatLoading,
} from "../../../context/slices/generalinfoSlice";
import "../../../css/style.css";
import "../../../css/tailwind.css";
import { GetAllClasses } from "../../../utils/DataBaseInter";
import { getArabicDayName } from "../../../utils/Informations";

function SessionHolder({ session }) {
  const Classes = useSelector((state) => state.generalInfo.Classes);
  const dispatch = useDispatch();
  const [showDetails, setShowDetails] = useState(false); // 👈 trigger on click

  const mergedClasses = useMemo(
    () =>
      (Classes || []).flatMap((obj) =>
        (obj.list || []).map((className) => ({ ...className, id: obj.id }))
      ),
    [Classes]
  );

  useEffect(() => {
    if (Classes.length === 0) loadClasses();
  }, []);

  const loadClasses = async () => {
    dispatch(UpdatLoading(true));
    const res = await GetAllClasses();
    if (res) dispatch(UpdatClasses(res));
    setTimeout(() => dispatch(UpdatLoading(false)), 1000);
  };

  const classInfo = mergedClasses.find(
    (e) => e.id === session.classdocid && e.actualName === session.classroom
  );

  const total = session.attendance?.length || 0;
  const present = session.attendance?.filter((e) => e.present).length || 0;
  const absent = total - present;
  const percentage = total ? Math.round((present / total) * 100) : 0;

  const sortedAttendance = useMemo(() => {
    return [...(session.attendance || [])].sort(
      (a, b) => Number(b.present) - Number(a.present)
    );
  }, [session.attendance]);

  const handlePrint = () => {
    const printContent = document.getElementById(
      "print-area" + session.id
    ).innerHTML;
    const printWindow = window.open("", "_blank");
    printWindow.document.open();
    printWindow.document.write(`
    <html>
      <head>
        <title>طباعة </title>
        <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
  
        <style>
        @page { size: A4; margin: 10mm; }
      
        body {
          font-family: "Noto Kufi Arabic", sans-serif;
        
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      
    
      
        table {
          width: 100%;
          border-collapse: collapse;
          text-align: center;
          font-size: 14px;
          border: 0.5px solid #000;
        }
      
        th, td {
          border: 0.5px solid #000;
          padding: 4px;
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

    printWindow.print();

    // printWindow.document.close();
    // printWindow.print();
    // printWindow.close();
  };
  return (
    <div
      dir="ltr"
      onClick={() => setShowDetails(!showDetails)} // 👈 click anywhere opens details
      className="border h-full rounded-xl p-6 my-5 bg-white shadow-sm text-sm cursor-pointer print:shadow-none print:border-none"
      style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}
    >
      {/* Print button (only after click) */}
      {showDetails && (
        <div className="flex justify-end mb-3 print:hidden">
          <button
            onClick={handlePrint}
            className="px-4 py-1 bg-gray-700 text-white text-xs rounded hover:bg-gray-800"
          >
            طباعة
          </button>
        </div>
      )}
      <div id={"print-area" + session.id}>
        {/* Session Info Grid — ALWAYS SHOWN */}
        <div className="grid md:grid-cols-3 gap-x-8 gap-y-2 text-gray-900">
          <p>
            <strong>اليوم:</strong> {getArabicDayName(session.day)}
          </p>
          <p>
            <strong>الوقت:</strong> {session.time}
          </p>
          <p>
            <strong>المستوى:</strong> {session.grade}
          </p>
          <p>
            <strong>التخصص:</strong> {session.speciality}
          </p>

          {session.type != "COURS" && (
            <p>
              <strong>الفوج:</strong> {session.section}
            </p>
          )}

          <p>
            <strong>المقياس:</strong> {session.subjectname}
          </p>
          <p>
            <strong>الأستاذ:</strong> {session.teacher}
          </p>
          <p>
            <strong>النوع:</strong> {session.type}
          </p>

          {!session.online && (
            <p>
              <strong>القاعة:</strong>{" "}
              {classInfo ? classInfo.Displayname : "----"}
            </p>
          )}

          {session.online && (
            <span className="italic font-medium">حصة افتراضية</span>
          )}

          {session.extrasession && (
            <span className="inline-block w-fit font-semibold bg-blue-900 text-white px-2 py-1 rounded-lg text-sm">
              حصة تعويضية
            </span>
          )}

          <p>
            <strong>تاريخ الإنشاء:</strong> {session.CreationDate}
          </p>
          <p>
            <strong>وقت الإنشاء:</strong> {session.CreationHour}
          </p>
        </div>

        {/* Attendance Summary (always visible if exists) */}
        {total > 0 && (
          <div className="mt-6 border-t pt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-gray-800">
            <p>
              عدد الطلبة: <strong>{total}</strong>
            </p>
            <p className="text-green-600">
              الحضور: <strong>{present}</strong>
            </p>
            <p className="text-red-600">
              الغياب: <strong>{absent}</strong>
            </p>
            <p
              className={`${
                percentage >= 50 ? "text-green-600" : "text-red-600"
              }`}
            >
              نسبة الحضور: <strong>{percentage}%</strong>
            </p>
          </div>
        )}

        {/* Attendance Table — ONLY AFTER CLICK */}
        {showDetails && total > 0 && (
          <div className="mt-4 border-t pt-3 text-gray-800">
            <h4 className="font-semibold mb-3">قائمة الحضور:</h4>

            <div className="overflow-auto print:overflow-visible">
              <table className="min-w-full border border-gray-300 text-sm text-center">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-2 py-1">الاسم</th>
                    <th className="border px-2 py-1">اللقب</th>
                    <th className="border px-2 py-1">رقم التسجيل</th>
                    <th className="border px-2 py-1">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedAttendance.map((e, index) => (
                    <tr key={index} className="odd:bg-white even:bg-gray-50">
                      <td className="border px-2 py-1">{e.firstnameAR}</td>
                      <td className="border px-2 py-1">{e.lastnameAR}</td>
                      <td className="border px-2 py-1">{e.matricule}</td>
                      <td
                        className={`border px-2 py-1 font-semibold ${
                          e.present ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {e.present ? "حاضر" : "غائب"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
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
}

export default SessionHolder;
