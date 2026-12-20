import { useDispatch } from "react-redux";
import { pushTab } from "../../features/tab/tabSlice";
import { useSelector } from "react-redux";
import type { RootState } from "../../store";

function Settings() {
  const { id, name, email } = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();

  const avatarLetter = name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="h-full overflow-y-auto px-4 pb-6">
      <div className="flex flex-col items-center pt-5 pb-10">
        <div className="flex size-32 items-center justify-center rounded-full bg-blue-500 text-5xl font-semibold text-white">
          {avatarLetter}
        </div>

        <h2 className="mt-12 text-xl font-semibold text-text">{name || "User"}</h2>
      </div>

      <div className="rounded-3xl bg-surface p-5 shadow-sm">
        <div className="flex items-center gap-4 py-2">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white">
            @
          </div>

          <div className="min-w-0">
            <p className="truncate text-base text-text">{email || "No email available"}</p>
            <p className="text-sm text-muted">Email</p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-4 rounded-3xl bg-surface p-5 shadow-sm">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white">
          @
        </div>

        <div className="min-w-0">
          <p className="truncate text-base text-text">{id || "Not available"}</p>
          <p className="text-sm text-muted">Username</p>
        </div>
      </div>

      <div className="mt-5 rounded-3xl bg-surface p-5 shadow-sm">
        <button
          type="button"
          onClick={() => dispatch(pushTab("account"))}
          className="flex w-full items-center gap-4 text-left"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-white">
            <svg className="size-6">
              <use href="/img/icons.svg#user"></use>
            </svg>
          </div>

          <div>
            <p className="text-base text-text">Account</p>
            <p className="text-sm text-muted">Username, Bio, Birthday</p>
          </div>
        </button>
      </div>
    </div>
  );
}

export default Settings;
