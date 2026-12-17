import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatClasses,
  UpdatLoading,
} from "../../../context/slices/generalinfoSlice";
import { GetAllClasses } from "../../../utils/DataBaseInter";
import { ExamtimeSlots, getArabicDayName } from "../../../utils/Informations";

const TeacherExamsTableHolder = ({ schedule = [], teacher }) => {
  const dispatch = useDispatch();
  const Classes = useSelector((state) => state.generalInfo.Classes);
  const CurrentSem = useSelector((state) => state.generalInfo.CurrentSem);

  const [DataToDisplay, setDataToDisplay] = useState([]);

  useEffect(() => {
    if (Classes.length === 0) loadClasses();
  }, []);
  console.log(schedule);
  useEffect(() => {
    const list = schedule
      .map((e) => {
        const classroom = e.classrooms?.find((c) =>
          c.teachers?.some((t) => t.teacherid == teacher.id)
        );

        // ✅ GROUP SUBJECTS FOR THIS SESSION ONLY, WITH STUDENTS
        const groupedSubjects = Object.entries(
          (e.attendance || []).reduce((acc, ee) => {
            if (!acc[ee.grade]) acc[ee.grade] = {};
            if (!acc[ee.grade][ee.speciality])
              acc[ee.grade][ee.speciality] = {};

            if (!acc[ee.grade][ee.speciality][ee.subjectname])
              acc[ee.grade][ee.speciality][ee.subjectname] = [];

            // Push student info
            acc[ee.grade][ee.speciality][ee.subjectname].push({
              firstnameAR: ee.firstnameAR,
              lastnameAR: ee.lastnameAR,
              matricule: ee.matricule,
            });

            return acc;
          }, {})
        ).map(([grade, specialities]) => ({
          grade,
          specialities: Object.entries(specialities).map(
            ([speciality, subjects]) => ({
              speciality,
              subjects: Object.entries(subjects).map(
                ([subjName, students]) => ({
                  subjectName: subjName,
                  students,
                })
              ),
            })
          ),
        }));

        return {
          date: e.date,
          day: e.day,
          time: e.time,
          rattorextra: e.rattorextra,
          classroom,
          subjects: groupedSubjects, // ✅ subjects now include students
        };
      })
      .filter((e) => e.date && e.classroom)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    setDataToDisplay(list);
  }, [schedule, teacher.id]);

  const loadClasses = async () => {
    dispatch(UpdatLoading(true));
    const res = await GetAllClasses();
    if (res) dispatch(UpdatClasses(res));
    setTimeout(() => dispatch(UpdatLoading(false)), 800);
  };

  // merge classes
  const mergedClasses = (Classes || []).flatMap((obj) =>
    (obj.list || []).map((cls) => ({ ...cls, id: obj.id }))
  );

  const findclassname = (id, actname) =>
    mergedClasses.find((e) => e.id === id && e.actualName === actname);

  const handlePrint = () => {
    const printContent = document.getElementById(
      "print-area" + teacher.id
    ).innerHTML;
    const printWindow = window.open("", "_blank");
    printWindow.document.open();
    printWindow.document.write(`
      <html>
        <head>
          <title>طباعة الجدول</title>
          <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
    
          <style>
          @page { size: A4; margin: 10mm; }
        
          body {
            font-family: "Noto Kufi Arabic", sans-serif;
            direction: rtl;
            text-align: right;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        
          img {
            width: 4rem !important;
            height: 4rem !important;
            object-fit: cover !important;
            border-radius: 50% !important;
            display: block;
          }
        
          table {
            width: 100%;
            border-collapse: collapse;
            text-align: center;
            font-size: 7px;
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

  const sortedData = [...DataToDisplay].sort((a, b) => {
    // 🔹 sort by date first
    const dateDiff = new Date(a.date) - new Date(b.date);
    if (dateDiff !== 0) return dateDiff;

    // 🔹 same date → sort by timeSlots order
    return ExamtimeSlots.indexOf(a.time) - ExamtimeSlots.indexOf(b.time);
  });
  return (
    <div className="p-3" dir="rtl">
      <div id={"print-area" + teacher.id} className="mt-4">
        <div className="text-right mb-4 leading-relaxed">
          <p className="text-lg font-bold text-gray-800">
            الجدول الزمني لمراقبة الامتحانات الاستدراكية
          </p>
          <p className="text-lg font-bold text-gray-800">
            {CurrentSem === "s1" ? "السداسي الأول" : "السداسي الثاني"}
          </p>{" "}
          <p className="text-lg font-bold text-gray-800">
            الموسم الجامعي 2027/2026
          </p>
          <div className="flex items-start gap-2 ">
            <p dir="rtl" className="text-lg font-bold text-gray-800">
              {" "}
              {"الاستاذ"}{" "}
            </p>
            <p dir="rtl" className="text-lg font-bold text-gray-800">
              {"(ة) :"}{" "}
            </p>
            <p className="text-lg font-bold text-gray-800">
              {`${teacher.firstnameAR || ""} ${
                teacher.lastnameAR || ""
              }`.trim()}
            </p>
          </div>
        </div>

        <table className="min-w-full border text-sm text-center mt-3">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2 border border-gray-400">#</th>
              <th className="p-2 border border-gray-400">التاريخ / اليوم</th>
              <th className="p-2 border border-gray-400">التوقيت</th>
              <th className="p-2 border border-gray-400">القاعة</th>
              <th className="p-2 border border-gray-400">
                {" "}
                المقاييس و الطلبة{" "}
              </th>
              <th className="p-2 border border-gray-400">الامتحان</th>
            </tr>
          </thead>

          <tbody>
            {sortedData.map((e, i) => {
              const classInfo = findclassname(
                e.classroom.classdocid,
                e.classroom.classroom
              );

              // 🔹 how many rows share this date
              const dateCount = DataToDisplay.filter(
                (d) => d.date === e.date
              ).length;

              // 🔹 first row of this date?
              const isFirstDateRow =
                DataToDisplay.findIndex((d) => d.date === e.date) === i;

              return (
                <tr key={i} className="border border-gray-300">
                  <td className="p-2 border border-gray-400">{i + 1}</td>

                  {isFirstDateRow && (
                    <td
                      rowSpan={dateCount}
                      className="p-2 border border-gray-400 font-semibold bg-gray-50"
                    >
                      <div>{e.date}</div>
                      <div className="text-xs text-gray-500">
                        {getArabicDayName(e.day)}
                      </div>
                    </td>
                  )}

                  <td className="p-2 border border-gray-400">{e.time}</td>

                  <td className="p-2 border border-gray-400">
                    {classInfo?.Displayname || (
                      <span className="text-red-500 italic">غير محددة</span>
                    )}
                  </td>
                  <td className="p-2 border border-gray-400 text-right">
                    {e.subjects.map((gradeGroup, gIdx) => (
                      <div key={gIdx} className="mb-4">
                        <p className="font-bold underline text-sm">
                          {gradeGroup.grade}
                        </p>

                        {gradeGroup.specialities.map((specGroup, sIdx) => (
                          <div key={sIdx} className="mr-4 mt-1">
                            <p className="font-semibold text-sm">
                              {specGroup.speciality}
                            </p>

                            {specGroup.subjects.map((subj, sIdx2) => (
                              <div key={sIdx2} className="mr-6 mt-1">
                                <p className="font-medium text-xs">
                                  {subj.subjectName}
                                </p>

                                <ul className="list-disc text-xs mr-6">
                                  {subj.students.map((stu, i) => (
                                    <li key={i}>
                                      {stu.firstnameAR} {stu.lastnameAR} (
                                      {stu.matricule})
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    ))}
                  </td>
                  <td className="p-2 border border-gray-400">
                    {e.rattorextra === "Rattrapage" ? "استدراك" : "تعويضي"}
                  </td>
                </tr>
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

export default TeacherExamsTableHolder;
