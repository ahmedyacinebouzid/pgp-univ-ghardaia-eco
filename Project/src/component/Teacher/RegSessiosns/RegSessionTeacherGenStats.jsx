import React, { useState } from "react";

function RegSessionTeacherGenStats({ listt = [] }) {
  const [combo, setCombo] = useState("ALL");

  // 🔹 build unique grade-speciality combos
  const combos = [];
  listt.forEach((e) => {
    if (e.grade && e.speciality) {
      const key = `${e.grade} | ${e.speciality}`;
      if (!combos.includes(key)) combos.push(key);
    }
  });

  // 🔹 apply filter
  const filteredList =
    combo === "ALL"
      ? listt
      : listt.filter((e) => `${e.grade} | ${e.speciality}` === combo);

  // unique ordered subject names
  const subjects = [];
  filteredList.forEach((s) => {
    if (s.subjectname && !subjects.includes(s.subjectname)) {
      subjects.push(s.subjectname);
    }
  });

  const totalAttendance = filteredList.flatMap((e) => e.attendance).length;
  const totalPresent = filteredList
    .flatMap((e) => e.attendance)
    .filter((e) => e.present === true).length;

  const globalAttendance =
    totalAttendance !== 0
      ? Math.round((totalPresent / totalAttendance) * 100)
      : 0;

  return (
    <div
      className="print-area bg-white p-6 rounded-lg shadow-sm"
      dir="rtl"
      style={{ fontFamily: "Tahoma, Arial" }}
    >
      {/* HEADER */}
      <div className="mb-6 border-b pb-3">
        <h3 className="text-xl font-bold text-gray-800">إحصائيات الحصص</h3>
        <p className="text-sm text-gray-600">
          ملخص الحضور حسب المادة ونوع الحصة
        </p>
      </div>

      {/* FILTER */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="font-semibold text-gray-700">المستوى و التخصص:</label>
        <select
          value={combo}
          onChange={(e) => setCombo(e.target.value)}
          className="border rounded px-3 py-1"
        >
          <option value="ALL">الكل</option>
          {combos.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* GLOBAL STATS */}
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="border rounded p-4 bg-gray-50">
          <p className="text-sm text-gray-600">عدد الحصص الكلي</p>
          <p className="text-2xl font-bold text-gray-800">
            {filteredList.length}
          </p>
        </div>

        <div className="border rounded p-4 bg-gray-50">
          <p className="text-sm text-gray-600">نسبة الحضور العامة</p>
          <p className="text-2xl font-bold text-green-700">
            {globalAttendance}%
          </p>
        </div>
      </div>

      {/* SUBJECTS */}
      <div className="space-y-5">
        {subjects.map((subject) => {
          const subjectSessions = filteredList.filter(
            (s) => s.subjectname === subject
          );

          const count = (type) =>
            subjectSessions.filter((s) => s.type === type).length;

          const attendance = (type) => {
            const total = subjectSessions
              .filter((s) => s.type === type)
              .flatMap((e) => e.attendance).length;

            const attended = subjectSessions
              .filter((s) => s.type === type)
              .flatMap((e) => e.attendance)
              .filter((e) => e.present === true).length;

            return total !== 0 ? Math.round((attended / total) * 100) : 0;
          };

          return (
            <div
              key={subject}
              className="border rounded-lg p-4 bg-white shadow-sm"
            >
              {/* SUBJECT HEADER */}
              <div className="mb-3 border-b pb-2">
                <h4 className="text-lg font-bold text-gray-800">{subject}</h4>
                <p className="text-sm text-gray-600">
                  عدد الحصص: {subjectSessions.length}
                </p>
              </div>

              {/* SUBJECT DETAILS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                <div className="border rounded p-3 bg-gray-50">
                  <p className="font-semibold">محاضرة (COURS)</p>
                  <p className="text-sm text-gray-600">{count("COURS")} حصة</p>
                  <p className="text-green-700 font-bold">
                    {attendance("COURS")}%
                  </p>
                </div>

                <div className="border rounded p-3 bg-gray-50">
                  <p className="font-semibold">أعمال موجهة (TD)</p>
                  <p className="text-sm text-gray-600">{count("TD")} حصة</p>
                  <p className="text-green-700 font-bold">
                    {attendance("TD")}%
                  </p>
                </div>

                <div className="border rounded p-3 bg-gray-50">
                  <p className="font-semibold">أعمال تطبيقية (TP)</p>
                  <p className="text-sm text-gray-600">{count("TP")} حصة</p>
                  <p className="text-green-700 font-bold">
                    {attendance("TP")}%
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RegSessionTeacherGenStats;
