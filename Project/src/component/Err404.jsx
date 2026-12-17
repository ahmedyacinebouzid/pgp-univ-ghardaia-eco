import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import "../css/style.css";

const RESET_APP = "RESET_APP";

const resetApp = () => ({
  type: RESET_APP,
});

// Your root reducer with reset logic
// Note: If you use combineReducers, this should be in your store setup
const rootReducer = (state, action) => {
  if (action.type === RESET_APP) {
    state = undefined;
  }
  return state; // This is a placeholder — you should replace this with your combined reducer call
};

function Err404() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    // Clear localStorage
    localStorage.clear();

    // Dispatch redux reset action
    dispatch(resetApp());

    // Redirect after a short delay so user can see the message
    const timer = setTimeout(() => {
      navigate("/");
    }, 2000);

    return () => clearTimeout(timer);
  }, [dispatch, navigate]);

  return (
    <div>
      <div className="lg:w-full fullwidth lg:h-screen fullheight updating-card-part-main flex items-center justify-center">
        <div className="w-full h-screen flex items-center justify-center">
          <div className="updating_card_internet w-full h-screen flex flex-col items-center justify-around ">
            <h1 className="input-h text-center text-4xl">
              اوه !! لم يتم العثور على الصفحة
            </h1>
            <img
              src="https://stories.freepiklabs.com/storage/26838/oops-404-error-with-a-broken-robot-pana-2854.png"
              alt="Page not found"
            />
            <p className="mt-4 text-center text-gray-600">
              سيتم إعادة التوجيه إلى الصفحة الرئيسية...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Err404;
