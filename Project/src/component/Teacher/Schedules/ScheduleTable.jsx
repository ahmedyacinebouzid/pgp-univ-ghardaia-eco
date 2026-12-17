import React, { useEffect, useMemo } from "react";
import {
  days,
  formatDate,
  getArabicDayName,
  getUniqueSlotsForTeacher,
  timeSlots,
} from "../../../utils/Informations";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatClasses,
  UpdatLoading,
} from "../../../context/slices/generalinfoSlice";
import { GetAllClasses } from "../../../utils/DataBaseInter";
import { FiLink } from "react-icons/fi";

const ScheduleTable = ({ schedule }) => {
  // Helper to get data per day & time slot
  console.log(schedule);
  const dispatch = useDispatch();
  const ExtraSessionShotCutList = useSelector(
    (state) => state.generalInfo.ExtraSessionShotCutList
  );

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const getSlot = (day, time) => {
    let listt = getUniqueSlotsForTeacher(schedule);
    return (
      listt.find((s) => s.day === day && s.time === time) || {
        subjectid: "",
        subjectname: "",
        teacherid: "",
        teacher: "",
        classroom: "",
        classdocid: "",
        type: "",
      }
    );
  };

  const Classes = useSelector((state) => state.generalInfo.Classes);
  const mergedClasses = (Classes || []).flatMap((obj) =>
    (obj.list || []).map((className) => ({ ...className, id: obj.id }))
  );
  console.log(Classes);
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

  const findclassname = (id, actname) =>
    mergedClasses.find((e) => e.id === id && e.actualName === actname);

  const today = useMemo(() => formatDate(new Date()), []);

  // 🔹 Filter & prepare extra sessions for a slot
  const LoojForExtraSession = (slot) => {
    console.log(slot);
    if (!slot || !CurrentUserInfo?.id) return [];
    console.log(ExtraSessionShotCutList);
    const teacherSessions = ExtraSessionShotCutList.flatMap(
      (e) => e.list || []
    );
    return teacherSessions
      .filter(
        (e) =>
          e.teacherid === CurrentUserInfo.id &&
          e.date >= today &&
          e.day === slot.day &&
          e.time === slot.time
      )
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  return (
    <table className="min-w-full table-auto text-sm text-center  ">
      <thead className="bg-gray-200">
        <tr>
          <th className="p-3 bg-indigo-200 font-semibold rounded-tl-xl">
            اليوم / الوقت
          </th>
          {timeSlots.map((slot, i) => (
            <th key={i} className="p-2">
              {slot}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {days.map((day) => (
          <tr key={day} className="border-t">
            <td className="p-2 font-semibold bg-gray-50">
              {getArabicDayName(day)}
            </td>

            {timeSlots.map((time) => {
              const slot = getSlot(day, time);
              const classInfo = findclassname(slot.classdocid, slot.classroom);
              console.log(slot);
              const extraSessions = LoojForExtraSession({
                day: day,
                time: time,
              });
              const hasExtra = extraSessions.length > 0;

              return (
                <td
                  key={`${day}-${time}`}
                  className="p-2 cursor-pointer align-top transition-colors duration-200"
                >
                  {hasExtra ? (
                    <div className="flex flex-col gap-1">
                      <p className="text-blue-500">
                        توجد حصة إضافية مبرمجة <br /> في التاريخ:
                      </p>
                      <p className="text-blue-500 font-semibold">
                        {extraSessions[0]?.date || "—"}
                      </p>
                    </div>
                  ) : slot ? (
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="font-bold">{slot.grade}</span>
                      <span className="font-bold">{slot.speciality}</span>
                      {slot.type !== "COURS" && (
                        <span className="font-bold">{slot.section}</span>
                      )}
                      <span className="font-bold">{slot.subjectname}</span>
                      <span className="italic">{slot.type}</span>
                      {classInfo ? (
                        <span className="italic">{classInfo.Displayname}</span>
                      ) : (
                        <span className="italic">----</span>
                      )}
                      {slot.splitsession && (
                        <span className="italic  font-medium">
                          {" "}
                          SG : {slot.sousgrp}{" "}
                        </span>
                      )}

                      {slot.linkedsession && (
                        <div className="text-center flex flex-col items-center  ">
                          {slot.gradeSpecList.map((e) => {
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
                      {slot.multigrpsession && (
                        <div className="text-center items-center  ">
                          {slot.groups.map((e, index) => {
                            return (
                              <span className="">
                                G{e}
                                {index == slot.groups.length - 1
                                  ? ""
                                  : "-"}{" "}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1 text-xs">empty</div>
                  )}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default ScheduleTable;
