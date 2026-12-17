import React from "react";
import { useSelector } from "react-redux";
import { getArabicDayName } from "../../../utils/Informations";

function SessionHolder({ session }) {
  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );

  const isPresent = session.attendance?.some(
    (e) => e.id === CurrentUserInfo?.id
  );

  return (
    <div
      dir="rtl"
      className="border rounded-xl p-5 my-4 bg-white shadow-md text-sm"
    >
      <div className="flex flex-col sm:flex-row justify-between mb-4">
        <h2 className="text-lg font-bold text-indigo-700">
          {getArabicDayName(session.day)}
        </h2>
        <span className="text-sm text-gray-500">{`التاريخ: ${session.CreationDate}`}</span>
      </div>

      <div className="lg:grid grid-cols-2 sm:grid-cols-3 gap-3 text-gray-800 leading-relaxed">
        <p>
          <span className="font-semibold text-gray-600">الوقت:</span>{" "}
          {session.time}
        </p>
        <p>
          <span className="font-semibold text-gray-600">المادة:</span>{" "}
          {session.subject}
        </p>
        <p>
          <span className="font-semibold text-gray-600">المجموعة:</span>{" "}
          {session.group}
        </p>
        <p>
          <span className="font-semibold text-gray-600">النوع:</span>{" "}
          {session.type}
        </p>
        <p>
          <span className="font-semibold text-gray-600">القسم:</span>{" "}
          {session.class}
        </p>
      </div>

      <div className="mt-4">
        {isPresent ? (
          <p className="text-green-700 font-semibold bg-green-100 p-2 px-4 rounded-md inline-block">
            تم تسجيل حضورك
          </p>
        ) : (
          <p className="text-red-700 font-semibold bg-red-100 p-2 px-4 rounded-md inline-block">
            لم يتم تسجيل حضورك
          </p>
        )}
      </div>
    </div>
  );
}

export default SessionHolder;
