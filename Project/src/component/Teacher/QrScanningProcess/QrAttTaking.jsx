import React, { useEffect, useState } from "react";

import QRCode from "react-qr-code";

import { useSelector } from "react-redux";

import { usersplaturl } from "../../../utils/FacData";

function QrAttTaking({ currentSession }) {
  const Loading = useSelector((state) => state.generalInfo.Loading);

  const TodaysTeacherSessions = useSelector(
    (state) => state.generalInfo.TodaysTeacherSessions
  );

  const [SelectedSession, setSelectedSession] = useState(null);

  console.log("TodaysTeacherSessions:", TodaysTeacherSessions);
  console.log("currentSession:", currentSession);
  console.log("SelectedSession:", SelectedSession);

  // ---------------------------------------------------------
  // Get all sessions belonging to the current session/time
  // ---------------------------------------------------------
  function getallcurrentsessions() {
    if (!currentSession) {
      return [];
    }

    return TodaysTeacherSessions.filter((e) => e.time == currentSession.time);
  }

  // ---------------------------------------------------------
  // Initialize selected session
  // ---------------------------------------------------------
  useEffect(() => {
    if (!currentSession) {
      setSelectedSession(null);
      return;
    }

    const sessions = getallcurrentsessions();

    if (sessions.length === 0) {
      setSelectedSession(null);
      return;
    }

    // For linked session, select the matching
    // grade + speciality first
    if (currentSession.linkedsession) {
      const selected = sessions.find(
        (e) =>
          e.grade == currentSession.grade &&
          e.speciality == currentSession.speciality
      );

      if (selected) {
        setSelectedSession(selected);
      } else {
        // Don't automatically use another linked session.
        // User must select one.
        setSelectedSession(null);
      }
    } else {
      // Normal session
      setSelectedSession(sessions[0]);
    }
  }, [
    TodaysTeacherSessions,
    currentSession?.time,
    currentSession?.grade,
    currentSession?.speciality,
    currentSession?.linkedsession,
  ]);

  // ---------------------------------------------------------
  // Select linked session
  // ---------------------------------------------------------
  function SelectLinkedSession(session) {
    setSelectedSession(session);
  }

  return (
    <div className="w-full max-w-full text-right space-y-4 p-3 sm:p-4 bg-white rounded shadow-md overflow-hidden">
      {/* -------------------------------------------------- */}
      {/* Linked session selection */}
      {/* -------------------------------------------------- */}

      {currentSession?.linkedsession && (
        <div className="space-y-3 w-full">
          <p className="font-medium text-gray-700 text-sm sm:text-base">
            الرجاء اختيار التخصص لعرض رمز QR الخاص به
          </p>

          <div className="grid grid-cols-1 xs:grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full">
            {getallcurrentsessions().map((e) => {
              const isSelected = SelectedSession && SelectedSession.id == e.id;

              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => SelectLinkedSession(e)}
                  className={`w-full sm:w-auto min-w-0 px-3 sm:px-4 py-2 rounded-lg text-sm transition ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                  }`}
                >
                  <p className="truncate">{e.grade}</p>

                  <p className="truncate">{e.speciality}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* -------------------------------------------------- */}
      {/* Attendance count */}
      {/* -------------------------------------------------- */}

      {SelectedSession && (
        <div
          dir="rtl"
          className="flex flex-wrap items-center justify-start gap-2 bg-blue-50 border border-blue-200 rounded-xl px-3 sm:px-4 py-2 w-full"
        >
          <p className="text-sm text-blue-700">عدد الحضور</p>

          <p className="text-blue-700 font-semibold">
            {(SelectedSession.attendance || []).length}
          </p>

          <p className="text-xs sm:text-sm text-gray-500 mr-2">
            {SelectedSession.grade}
          </p>

          <p className="text-xs sm:text-sm text-gray-500">
            {SelectedSession.speciality}
          </p>
        </div>
      )}

      {/* -------------------------------------------------- */}
      {/* Instructions */}
      {/* -------------------------------------------------- */}

      <div dir="rtl" className="text-center space-y-1 px-2">
        <p className="text-base sm:text-lg font-medium text-gray-700">
          يرجى السماح للطلبة لمسح رمز QR
        </p>

        <p className="text-sm sm:text-lg font-medium text-gray-700">
          الواحد تلو الآخر
        </p>
      </div>

      {/* -------------------------------------------------- */}
      {/* QR Code */}
      {/* -------------------------------------------------- */}

      {SelectedSession && (
        <div className="w-full flex justify-center overflow-hidden">
          <div className="bg-white p-2 sm:p-4 rounded-lg shadow-lg border max-w-full">
            {!Loading && (
              <div className="w-[min(70vw,300px)] sm:w-[300px] aspect-square flex items-center justify-center">
                <QRCode
                  value={
                    `${usersplaturl}/takingattendance/` + SelectedSession.id
                  }
                  size={300}
                  style={{
                    width: "100%",
                    height: "100%",
                    maxWidth: "100%",
                  }}
                  fgColor="#000000"
                  bgColor="#ffffff"
                  level="H"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* -------------------------------------------------- */}
      {/* No selection */}
      {/* -------------------------------------------------- */}

      {currentSession?.linkedsession && !SelectedSession && (
        <div className="text-center text-gray-500 py-6 px-2 text-sm sm:text-base">
          الرجاء اختيار التخصص أولا
        </div>
      )}
    </div>
  );
}

export default QrAttTaking;
