import React, { useState } from "react";
import { getArabicDayName } from "../../../utils/Informations";
import { FiLink } from "react-icons/fi";

function SessionHolder({ session }) {
  const [showAttendance, setShowAttendance] = useState(false);

  return (
    <div
      dir="rtl"
      className="border rounded-lg p-5 my-3 bg-white shadow-md text-sm space-y-3"
      style={{ fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" }}
    >
      <div className=" flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div className="space-y-1 text-gray-900">
          <p className="font-bold text-indigo-600 text-lg">
            {" "}
            {getArabicDayName(session.day)}
          </p>
          <p className="font-semibold">الوقت: {session.time}</p>
          <p className="font-semibold">المستوى: {session.grade}</p>
          <p className="font-semibold">التخصص: {session.speciality}</p>
          <p className="font-semibold">الشعبة: {session.section}</p>
          <p className="font-semibold">المادة: {session.subject}</p>
          <p>المجموعة: {session.group}</p>
          <p className="text-gray-600 italic">النوع: {session.type}</p>
          {session.splitsession && (
            <p className="italic  font-medium"> حصة تفويج</p>
          )}
          {session.linkedsession && (
            <p className="italic  font-medium"> حصة موحدة</p>
          )}
          {session.linkedsession && (
            <div className="text-center flex flex-col items-center  ">
              {session.gradeSpecList.map((e) => {
                return (
                  <div>
                    <p>
                      <FiLink />
                    </p>
                    <p>{e.grade}</p>
                    <p>{e.speciality}</p>
                  </div>
                );
              })}
            </div>
          )}
          {session.splitsession && (
            <p className="italic  font-medium"> SG : {session.sousgrp} </p>
          )}
          <p className="text-gray-600 italic">القسم: {session.class}</p>
          <p className="text-gray-400 italic text-xs">
            تم الإنشاء: {session.CreationDate} - {session.CreationHour}
          </p>
        </div>

        <div className="text-right md:text-right text-gray-800 space-y-2">
          <p className="text-right">
            الحضور: <strong>{session.attendance.length}</strong>
          </p>
          {session.attendance.length > 0 && (
            <button
              onClick={() => setShowAttendance(!showAttendance)}
              className="px-4 py-1 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-700 transition-colors"
            >
              {showAttendance ? "إخفاء الحضور" : "عرض الحضور"}
            </button>
          )}
        </div>
      </div>

      {showAttendance && session.attendance.length > 0 && (
        <div className="mt-4 border-t pt-3 text-gray-800">
          <h4 className="font-semibold mb-2">قائمة الحضور:</h4>
          <ul className="list-disc list-inside space-y-1">
            {session.attendance.map((e, index) => (
              <li key={index}>{e.name}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default SessionHolder;
