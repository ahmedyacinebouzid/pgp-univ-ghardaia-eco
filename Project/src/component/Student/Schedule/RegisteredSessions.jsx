import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  UpdatLoading,
  UpdatStudentSessionsPaginated,
} from "../../../context/slices/generalinfoSlice";
import { GetStudentSessionsPaginated } from "../../../utils/DataBaseInter";
import SessionHolder from "./SessionHolder";

function RegisteredSessions() {
  const dispatch = useDispatch();

  const CurrentUserInfo = useSelector(
    (state) => state.generalInfo.CurrentUserInfo
  );
  const StudentSessionsPaginated = useSelector(
    (state) => state.generalInfo.StudentSessionsPaginated
  );

  const [NoUpdat, setNoUpdat] = useState(false);

  useEffect(() => {
    if (CurrentUserInfo.id && StudentSessionsPaginated.length === 0) {
      GetSession();
    }
  }, [CurrentUserInfo.id]);

  const GetSession = async () => {
    dispatch(UpdatLoading(true));
    const owner = CurrentUserInfo.id;

    const res = await GetStudentSessionsPaginated(
      CurrentUserInfo.grade,
      CurrentUserInfo.speciality,
      CurrentUserInfo.section,
      StudentSessionsPaginated
    );
    if (res) {
      dispatch(UpdatStudentSessionsPaginated(res));
      setNoUpdat(res === StudentSessionsPaginated);
    }

    setTimeout(() => dispatch(UpdatLoading(false)), 1500);
  };

  // Sort sessions by latest CreationDate and CreationHour
  const sortedSessions = [...StudentSessionsPaginated].sort((a, b) => {
    const getDateTime = (session) =>
      new Date(`${session.CreationDate} ${session.CreationHour}`);

    return getDateTime(b) - getDateTime(a); // Newest first
  });

  return (
    <div>
      {sortedSessions.length > 0 ? (
        <div>
          {sortedSessions.map((session, index) => (
            <SessionHolder key={index} session={session} />
          ))}

          {!NoUpdat && (
            <div className="w-full mt-4 flex items-center justify-center">
              <button
                className="px-4 py-2 rounded-lg bg-blue-600 text-white shadow hover:bg-blue-700"
                onClick={GetSession}
              >
                المزيد
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-center h-full text-gray-500 text-lg font-semibold">
          لا توجد حصص مسجلة
        </div>
      )}
    </div>
  );
}

export default RegisteredSessions;
