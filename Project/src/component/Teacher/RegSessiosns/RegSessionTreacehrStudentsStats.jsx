import React, { useState } from "react";

function RegSessionTreacehrStudentsStats({ listt = [] }) {
  const [combo, setCombo] = useState("ALL");
  const [subjectFilter, setSubjectFilter] = useState("ALL");

  // 🔹 absence filter
  const [absType, setAbsType] = useState("COURS"); // COURS | TD | TP
  const [absMin, setAbsMin] = useState(""); // number

  // ===============================
  // 🔹 GRADE | SPECIALITY COMBOS
  // ===============================
  const combos = [];
  listt.forEach((e) => {
    if (e.grade && e.speciality) {
      const key = `${e.grade} | ${e.speciality}`;
      if (!combos.includes(key)) combos.push(key);
    }
  });

  // ===============================
  // 🔹 FILTER BY COMBO
  // ===============================
  const filteredByCombo =
    combo === "ALL"
      ? listt
      : listt.filter((e) => `${e.grade} | ${e.speciality}` === combo);

  // ===============================
  // 🔹 SUBJECTS
  // ===============================
  const subjects = [];
  filteredByCombo.forEach((e) => {
    if (e.subjectname && !subjects.includes(e.subjectname)) {
      subjects.push(e.subjectname);
    }
  });

  // ===============================
  // 🔹 FILTER BY SUBJECT
  // ===============================
  const filteredList =
    subjectFilter === "ALL"
      ? filteredByCombo
      : filteredByCombo.filter((e) => e.subjectname === subjectFilter);

  // ===============================
  // 🔥 MERGE STUDENTS
  // ===============================
  const studentsMap = {};

  filteredList.forEach((session) => {
    const type = session.type; // COURS | TD | TP

    session.attendance?.forEach((stu) => {
      const key = stu.matricule;

      if (!studentsMap[key]) {
        studentsMap[key] = {
          firstnameAR: stu.firstnameAR,
          lastnameAR: stu.lastnameAR,
          matricule: stu.matricule,
          COURS: { present: 0, absent: 0 },
          TD: { present: 0, absent: 0 },
          TP: { present: 0, absent: 0 },
        };
      }

      if (stu.present) {
        studentsMap[key][type].present++;
      } else {
        studentsMap[key][type].absent++;
      }
    });
  });

  let students = Object.values(studentsMap);

  // ===============================
  // 🔹 FILTER BY ABSENCE NUMBER
  // ===============================
  if (absMin !== "" && !isNaN(absMin)) {
    const min = Number(absMin);
    students = students.filter((s) => s[absType]?.absent >= min);
  }

  // ===============================
  // 📊 STATS
  // ===============================
  const attendancePercent = (type) => {
    const all = filteredList
      .filter((s) => s.type === type)
      .flatMap((s) => s.attendance || []);

    if (all.length === 0) return 0;

    const present = all.filter((e) => e.present).length;
    return Math.round((present / all.length) * 100);
  };

  const totalSessions = filteredList.length;

  const countByType = (type) =>
    filteredList.filter((s) => s.type === type).length;

  const fullAttendancePerc =
    filteredList.length > 0
      ? Math.round(
          (filteredList
            .flatMap((e) => e.attendance || [])
            .filter((e) => e.present).length /
            filteredList.flatMap((e) => e.attendance || []).length) *
            100
        )
      : 0;

  // ===============================
  // 🖨 PRINT
  // ===============================
  const handlePrint = () => {
    const printContent = document.getElementById("print-area").innerHTML;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>طباعة التقرير</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
          <style>@page { size: A4; margin: 10mm; }</style>
        </head>
        <body>${printContent}</body>
      </html>
    `);
    printWindow.print();
  };

  return (
    <div dir="rtl" className="p-4 text-right font-sans">
      <h3 className="text-lg mb-3">إحصائيات الطلبة</h3>

      {/* FILTERS */}
      <div className="mb-4 flex gap-4 flex-wrap items-center">
        <div>
          <label className="ml-2">المستوى والتخصص:</label>
          <select
            className="border px-2 py-1 rounded"
            value={combo}
            onChange={(e) => setCombo(e.target.value)}
          >
            <option value="ALL">الكل</option>
            {combos.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="ml-2">المقياس:</label>
          <select
            className="border px-2 py-1 rounded"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            <option value="ALL">الكل</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ABSENCE FILTER */}
      <div className="mb-4 flex gap-4 flex-wrap items-center">
        <div>
          <label className="ml-2">نوع الغياب:</label>
          <select
            className="border px-2 py-1 rounded"
            value={absType}
            onChange={(e) => setAbsType(e.target.value)}
          >
            <option value="COURS">COURS</option>
            <option value="TD">TD</option>
            <option value="TP">TP</option>
          </select>
        </div>

        <div>
          <label className="ml-2">عدد الغيابات ≥</label>
          <input
            type="number"
            min="0"
            className="border px-2 py-1 rounded w-24"
            value={absMin}
            onChange={(e) => setAbsMin(e.target.value)}
          />
        </div>

        <button
          onClick={() => {
            setAbsMin("");
            setAbsType("COURS");
          }}
          className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
        >
          إعادة تعيين
        </button>
      </div>

      {subjectFilter !== "ALL" && combo !== "ALL" && (
        <div>
          <button
            onClick={handlePrint}
            className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            طباعة التقرير
          </button>

          <div id="print-area" className="bg-white p-4 rounded shadow text-sm">
            {/* HEADER */}
            <div className="mb-4 border-b pb-3">
              <h3 className="text-xl font-bold">تقرير الحضور</h3>
              <p>{combo}</p>
              <p>المقياس: {subjectFilter}</p>
            </div>

            {/* GLOBAL STATS */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="border rounded p-3">
                <p>عدد الحصص</p>
                <p>{totalSessions}</p>
              </div>
              <div className="border rounded p-3">
                <p>نسبة الحضور</p>
                <p>{fullAttendancePerc}%</p>
              </div>
            </div>

            {/* TYPE STATS */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              {["COURS", "TD", "TP"].map((type) => (
                <div key={type} className="border rounded p-3 bg-gray-50">
                  <p>{type}</p>
                  <p>الحصص: {countByType(type)}</p>
                  <p>الحضور: {attendancePercent(type)}%</p>
                </div>
              ))}
            </div>

            {/* STUDENTS TABLE */}
            {students.length > 0 && (
              <table className="min-w-full border text-center">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-2 py-1">رقم التسجيل</th>
                    <th className="border px-2 py-1">اللقب</th>
                    <th className="border px-2 py-1">الاسم</th>
                    <th className="border px-2 py-1">COURS</th>
                    <th className="border px-2 py-1">TD</th>
                    <th className="border px-2 py-1">TP</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={i} className="odd:bg-white even:bg-gray-50">
                      <td className="border px-2 py-1">{s.matricule}</td>
                      <td className="border px-2 py-1">{s.lastnameAR}</td>
                      <td className="border px-2 py-1">{s.firstnameAR}</td>

                      {["COURS", "TD", "TP"].map((t) => (
                        <td key={t} className="border px-2 py-1">
                          <p className="text-green-600">حاضر: {s[t].present}</p>
                          <p className="text-red-600">غائب: {s[t].absent}</p>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default RegSessionTreacehrStudentsStats;
