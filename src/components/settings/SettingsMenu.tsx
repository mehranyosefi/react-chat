import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../store";
import type { ApiError } from "../../features/api/apiClient.type";
import { logout } from "../../features/auth/authSlice";
import BaseButton from "../base/BaseButton";

function SettingsMenu() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  function handleLogOut() {
    try {
      // TODO: handle logout service
      dispatch(logout());
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");

      navigate("/login");
    } catch (error) {
      const apiError = error as ApiError;
      console.error(apiError.message);
    }
  }

  return (
    <div className="menu-option absolute right-0 top-14 z-10 rounded-xl border border-border bg-surface p-2 shadow-lg">
      <ul className="list-none">
        <li>
          <BaseButton
            emitOnClick={handleLogOut}
            variant="none"
            paddingX="px-3"
            className="w-full text-left text-red-500 hover:bg-surface-secondary"
          >
            Logout
          </BaseButton>
        </li>
      </ul>
    </div>
  );
}

export default SettingsMenu;
