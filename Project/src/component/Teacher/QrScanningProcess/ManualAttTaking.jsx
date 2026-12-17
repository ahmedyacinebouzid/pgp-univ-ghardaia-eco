import React, { useEffect, useState } from "react";

import { useDispatch, useSelector } from "react-redux";

import { doc, updateDoc } from "firebase/firestore";

import {
  UpdatStudentsListForteacher,
  UpdatTodaysTeacherSessions,
} from "../../../context/slices/generalinfoSlice";

import { db } from "../../../firbase-config";

import {
  GetStudentsGradeSpecSec,
  GetStudentsGradeSpecSecours,
} from "../../../utils/DataBaseInter";

import { SessionsCollections } from "../../../utils/FireBaseFuncs";

import Input from "../../Input";

function ManualAttTaking({ currentSession }) {
  const dispatch = useDispatch();

  const TodaysTeacherSessions = useSelector(
    (state) => state.generalInfo.TodaysTeacherSessions
  );

  //--------- students list for manual attendance
  const StudentsListForteacher = useSelector(
    (state) => state.generalInfo.StudentsListForteacher
  );

  const [StudentListForAtt, setStudentListForAtt] = useState([]);

  // Selected session from linked sessions
  const [SelectedSession, setSelectedSession] = useState(null);

  const [searching, setsearching] = useState("");

  console.log("SelectedSession:", SelectedSession);
  console.log("StudentListForAtt:", StudentListForAtt);

  // ---------------------------------------------------------
  // Get all sessions belonging to this session/time
  // ---------------------------------------------------------
  function getallcurrentsessions() {
    return TodaysTeacherSessions.filter((e) => e.time == currentSession.time);
  }

  // ---------------------------------------------------------
  // Select the correct session
  // ---------------------------------------------------------
  const [SouGrp, setSouGrp] = useState(1);
  useEffect(() => {
    const sessions = getallcurrentsessions();

    if (sessions.length === 0) {
      setSelectedSession(null);
      setStudentListForAtt([]);
      return;
    }

    // If linked session, select according to grade + speciality
    if (currentSession.linkedsession) {
      const selected = sessions.find(
        (e) =>
          e.grade == currentSession.grade &&
          e.speciality == currentSession.speciality
      );

      if (selected) {
        setSelectedSession(selected);
        setStudentListForAtt(selected.attendance || []);
      } else {
        setSelectedSession(null);
        setStudentListForAtt([]);
      }
    } else {
      // Normal session: there should normally be only one
      const selected = sessions[0];

      setSelectedSession(selected);
      setStudentListForAtt(selected.attendance || []);
      if (selected.splitsession) {
        setSouGrp(selected.sousgrp);
        console.log(selected.sousgrp);
      }
    }
  }, [
    TodaysTeacherSessions,
    currentSession.time,
    currentSession.grade,
    currentSession.speciality,
    currentSession.linkedsession,
  ]);

  // ---------------------------------------------------------
  // Select another linked session
  // ---------------------------------------------------------
  function SelectLinkedSession(session) {
    setSelectedSession(session);
    setStudentListForAtt(session.attendance || []);
  }

  // ---------------------------------------------------------
  // Check if student is present
  // ---------------------------------------------------------
  function InList(id) {
    if (!SelectedSession) {
      return false;
    }

    const student = (SelectedSession.attendance || []).find((e) => e.id == id);

    return student ? student.present : false;
  }

  // ---------------------------------------------------------
  // Update local + Redux session
  // ---------------------------------------------------------
  function UpdateSessionInContext(updatedSession) {
    const list = TodaysTeacherSessions.map((e) =>
      e.id == updatedSession.id ? updatedSession : e
    );

    dispatch(UpdatTodaysTeacherSessions(list));

    setSelectedSession(updatedSession);
    setStudentListForAtt(updatedSession.attendance || []);
  }

  // ---------------------------------------------------------
  // Add student to attendance
  // ---------------------------------------------------------
  const UpdateSG = async (sg) => {
    if (!SelectedSession) {
      return;
    }

    const docRef = doc(db, SessionsCollections.id, SelectedSession.id);

    await updateDoc(docRef, {
      sousgrp: sg,
    });

    const updatedSession = {
      ...SelectedSession,
      sousgrp: sg,
    };

    UpdateSessionInContext(updatedSession);
  };

  const AddToList = async (student) => {
    if (!SelectedSession) {
      return;
    }

    console.log("first");

    const updatedAttendance = (SelectedSession.attendance || []).map((e) =>
      e.id == student.id ? { ...e, present: true } : e
    );

    const docRef = doc(db, SessionsCollections.id, SelectedSession.id);

    await updateDoc(docRef, {
      attendance: updatedAttendance,
    });

    const updatedSession = {
      ...SelectedSession,
      attendance: updatedAttendance,
    };

    UpdateSessionInContext(updatedSession);
  };

  // ---------------------------------------------------------
  // Remove student from attendance
  // ---------------------------------------------------------
  const RemoveFromList = async (id) => {
    if (!SelectedSession) {
      return;
    }

    const updatedAttendance = (SelectedSession.attendance || []).map((e) =>
      e.id == id ? { ...e, present: false } : e
    );

    const docRef = doc(db, SessionsCollections.id, SelectedSession.id);

    await updateDoc(docRef, {
      attendance: updatedAttendance,
    });

    const updatedSession = {
      ...SelectedSession,
      attendance: updatedAttendance,
    };

    UpdateSessionInContext(updatedSession);
  };

  // ---------------------------------------------------------
  // Search students
  // ---------------------------------------------------------
  function FilterStudentsSearch(list) {
    let ress = list;

    if (searching.trim() != "") {
      ress = ress.filter(
        (e) =>
          (e.firstnameAR || "").includes(searching) ||
          (e.lastnameAR || "").includes(searching) ||
          (e.matricule || "").includes(searching) ||
          searching.includes(e.firstnameAR || "") ||
          searching.includes(e.lastnameAR || "") ||
          searching.includes(e.matricule || "")
      );
    }
    console.log(SouGrp);
    if (SelectedSession.splitsession) {
      console.log(ress);
      ress = ress.filter((e) => e.sousgrp == SouGrp);
    }

    return ress;
  }

  return (
    <div dir="ltr" className="space-y-5 text-right">
      {/* -------------------------------------------------- */}
      {/* Linked sessions selection */}
      {/* -------------------------------------------------- */}

      {currentSession.linkedsession && (
        <div>
          <p>الرجاء تسجيل الحضور لكل تخصص معني بالحصة الموحدة</p>

          <div dir="rtl" className="flex gap-2 flex-wrap">
            {getallcurrentsessions().map((e) => {
              const isSelected = SelectedSession && SelectedSession.id == e.id;

              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => SelectLinkedSession(e)}
                  className={`px-4 py-2 rounded-lg text-sm transition ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                  }`}
                >
                  <p>{e.grade}</p>
                  <p>{e.speciality}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* -------------------------------------------------- */}
      {/* Legend */}
      {/* -------------------------------------------------- */}

      <div
        dir="rtl"
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
      >
        <p className="text-sm text-gray-600">
          <span className="text-green-600 font-semibold">✅ الأخضر:</span> حاضر
          — <span className="text-red-600 font-semibold">❌ الأحمر:</span> غائب
        </p>
      </div>

      {/* -------------------------------------------------- */}
      {/* Attendance count */}
      {/* -------------------------------------------------- */}

      {SelectedSession && (
        <div
          dir="rtl"
          className="flex items-center justify-start gap-2 bg-blue-50 border border-blue-200 rounded-xl px-4 py-2"
        >
          <p className="text-sm text-blue-700">عدد الطلبة</p>

          <p className="text-blue-700 font-semibold">
            {(SelectedSession.attendance || []).length}
          </p>

          <p className="text-sm text-blue-700 mr-4">الحضور:</p>

          <p className="text-green-700 font-semibold">
            {(SelectedSession.attendance || []).filter((e) => e.present).length}
          </p>
        </div>
      )}

      {/* -------------------------------------------------- */}
      {/* Search */}
      {/* -------------------------------------------------- */}

      <div>
        <Input
          placeholder="بحث"
          value={searching}
          onChange={(v) => {
            let text = v;

            // remove any character that is not a letter,
            // number, or space
            text = text.replace(/[^a-zA-Z0-9\u0600-\u06FF ]/g, "");

            // replace multiple spaces with a single space
            text = text.replace(/\s+/g, " ");

            // trim starting spaces
            text = text.trimStart();

            setsearching(text);
          }}
        />
      </div>

      {/* -------------------------------------------------- */}
      {/* Student List */}
      {/* -------------------------------------------------- */}

      {!SelectedSession && currentSession.linkedsession && (
        <div dir="rtl" className="text-center text-gray-500 py-8">
          الرجاء اختيار التخصص
        </div>
      )}

      {SelectedSession && (
        <div>
          {SelectedSession.splitsession && (
            <div dir="rtl">
              <p>
                الرجاء التأكد من اختيار الفوج الفرعي الصحيح قبل تحديد الحضور
              </p>

              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
                  الفوج الفرعي:
                </label>
                <select
                  className="border border-amber-300 bg-white px-4 py-2 rounded-lg text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-amber-200"
                  value={SouGrp}
                  onChange={(e) => {
                    console.log(e.target.value);
                    setSouGrp(e.target.value);
                    //--- update the session sougrp
                    UpdateSG(e.target.value);
                  }}
                >
                  {[1, 2].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 w-full">
            {FilterStudentsSearch(StudentListForAtt).map((student) => {
              const isPresent = InList(student.id);

              return (
                <button
                  key={student.id}
                  type="button"
                  onClick={() =>
                    isPresent ? RemoveFromList(student.id) : AddToList(student)
                  }
                  className={`relative w-full min-w-0 text-right border rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-all duration-200 group ${
                    isPresent
                      ? "bg-green-50 border-green-400 hover:bg-green-100"
                      : "bg-red-50 border-red-400 hover:bg-red-100"
                  }`}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between gap-2 mb-2 min-w-0">
                    {/* Student name */}
                    <p
                      className={`font-semibold text-sm sm:text-base truncate min-w-0 flex-1 ${
                        isPresent ? "text-green-700" : "text-red-700"
                      }`}
                    >
                      {(student.lastnameAR || "") +
                        " " +
                        (student.firstnameAR || "")}
                    </p>

                    {/* Status */}
                    <span
                      className={`shrink-0 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold ${
                        isPresent
                          ? "bg-green-500 text-white"
                          : "bg-red-500 text-white"
                      }`}
                    >
                      {isPresent ? "حاضر" : "غائب"}
                    </span>
                  </div>

                  {/* Student information */}
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <p className="text-gray-600 text-xs sm:text-sm truncate">
                      {student.matricule}
                    </p>

                    {student.dateofbirth && (
                      <p className="text-gray-500 text-xs truncate">
                        {student.dateofbirth}
                      </p>
                    )}
                  </div>

                  {/* Optional subject */}
                  {currentSession.rattsession && (
                    <div
                      dir="rtl"
                      className="mt-2 pt-2 border-t border-gray-200 text-right min-w-0"
                    >
                      <p className="text-xs text-gray-500">مادة</p>

                      <p className="text-sm font-medium truncate">
                        {student.subjectname}
                      </p>
                    </div>
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-black transition rounded-2xl pointer-events-none"></div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default ManualAttTaking;
