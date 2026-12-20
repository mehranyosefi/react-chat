import { useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../store";
import { pushTab } from "../../features/tab/tabSlice";
import BaseButton from "../base/BaseButton";
import BaseSwitchInputV2 from "../base/inputs/BaseSwitchInputV2";

function OptionMenu() {
  const dispatch = useDispatch<AppDispatch>();

  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem("theme") === "dark");

  function handleThemeChange(checked: boolean) {
    setIsDarkMode(checked);

    const theme = checked ? "dark" : "light";

    localStorage.setItem("theme", theme);
    document.documentElement.classList.toggle("dark", checked);
  }

  function handleSettings() {
    dispatch(pushTab("settings"));
  }

  return (
    <div className="menu-option absolute left-10 top-14 rounded-xl border border-border bg-surface p-2 shadow-lg">
      <ul className="list-none">
        <li>
          <label className="flex w-full cursor-pointer items-center justify-between gap-6 rounded-lg px-3 py-2 hover:bg-surface-secondary">
            <span className="flex items-center gap-3">
              <svg className="size-5 text-muted">
                <use href="/img/icons.svg#moon"></use>
              </svg>
              <span className="text-text">Night Mode</span>
            </span>

            <BaseSwitchInputV2
              aria-label="Night Mode"
              checked={isDarkMode}
              onChange={handleThemeChange}
            />
          </label>
        </li>

        <li>
          <BaseButton
            emitOnClick={handleSettings}
            variant="none"
            paddingX="px-3"
            className="w-full text-left text-text hover:bg-surface-secondary"
          >
            Settings
          </BaseButton>
        </li>
      </ul>
    </div>
  );
}

export default OptionMenu;
