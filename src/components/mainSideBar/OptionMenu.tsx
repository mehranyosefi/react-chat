import BaseButton from "../base/BaseButton";
import BaseSwitchInput from "../base/BaseSwitchInput";

type OptionMenuProps = {
  isDarkMode: boolean;
  onThemeChange: (checked: boolean) => void;
  onLogOut: () => void;
};

function OptionMenu({ isDarkMode, onThemeChange, onLogOut }: OptionMenuProps) {
  return (
    <div className="menu-option absolute left-10 top-14 rounded-xl border border-border bg-surface p-2 shadow-lg">
      <ul className="list-none">
        <li>
          <BaseSwitchInput
            aria-label="Night Mode"
            checked={isDarkMode}
            updateModel={onThemeChange}
            className="w-full"
            prepend={
              <div className="flex items-center gap-3">
                <svg className="size-5 text-muted">
                  <use href="/img/icons.svg#moon"></use>
                </svg>
                <span className="text-text">Night Mode</span>
              </div>
            }
          />
        </li>

        <li>
          <BaseButton
            emitOnClick={onLogOut}
            variant="none"
            paddingX="px-3"
            className="w-full text-left text-text hover:bg-surface-secondary"
          >
            Log out
          </BaseButton>
        </li>
      </ul>
    </div>
  );
}

export default OptionMenu;
