import { lazy, Suspense, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useOutsideClick } from "../../features/hooks/useOutsideClick";
import BaseButton from "../base/BaseButton";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../../store";
import { popTab, pushTab } from "../../features/tab/tabSlice";
import Tabs from "../tabs/Tabs";
import CreateContactForm from "../contact/CreateContactForm";
import { BaseModal } from "../base/modal/BaseModal";
import { useConversations } from "../../features/conversation/useConversation";
import { useContacts } from "../../features/contact/useContacts";
import { CreateContactContext } from "../contact/CreateContactContext";

const OptionMenu = lazy(() => import("./OptionMenu"));
const SettingsMenu = lazy(() => import("../settings/SettingsMenu"));

function MainSideBar() {
  const navigate = useNavigate();
  const [showOptionMenu, setShowOptionMenu] = useState<boolean>(false);

  const optionMenuRef = useRef<HTMLDivElement | null>(null);
  const [createContactModalIsOpen, setCreateContactModalIsOpen] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const activeTabId = useSelector((state: RootState) => state.tab.activeTabId);

  const isSubTab =
    activeTabId === "contacts" ||
    activeTabId === "chatroom" ||
    activeTabId === "settings" ||
    activeTabId === "account";

  const { conversations } = useConversations();
  const { contacts } = useContacts();

  useOutsideClick(optionMenuRef, () => setShowOptionMenu(false));

  function handleBackButton(): void {
    setShowOptionMenu(false);
    dispatch(popTab());

    if (activeTabId === "chatroom") {
      navigate("/");
    }
  }

  const openCreateContact = () => {
    setCreateContactModalIsOpen(true);
  };

  return (
    <div className="relative h-full">
      <div className="relative">
        <div className="flex items-center p-3 gap-x-4">
          {isSubTab && (
            <BaseButton
              emitOnClick={handleBackButton}
              className="size-10 flex items-center justify-center text-muted transition-colors duration-300 hover:bg-surface-secondary"
              paddingX="0"
              paddingY="0"
              variant="none"
              rounded="rounded-full"
            >
              <svg className="size-6">
                <use href="/img/icons.svg#arrow-back"></use>
              </svg>
            </BaseButton>
          )}

          {activeTabId === "settings" ? (
            <>
              <h2 className="flex-1 text-lg font-semibold text-text">Settings</h2>

              <BaseButton
                emitOnClick={() => dispatch(pushTab("account"))}
                variant="none"
                className="text-main font-medium"
              >
                Edit
              </BaseButton>

              <div ref={optionMenuRef} className="relative">
                <svg
                  onClick={() => setShowOptionMenu(!showOptionMenu)}
                  className="size-8 cursor-pointer text-muted transition-colors duration-300 hover:text-text"
                >
                  <use href="/img/icons.svg#menu"></use>
                </svg>

                {showOptionMenu && (
                  <Suspense fallback={null}>
                    <SettingsMenu />
                  </Suspense>
                )}
              </div>
            </>
          ) : activeTabId === "account" ? (
            <h2 className="flex-1 text-lg font-semibold text-text">Account</h2>
          ) : !isSubTab ? (
            <>
              <div ref={optionMenuRef} className="relative">
                <svg
                  onClick={() => setShowOptionMenu(!showOptionMenu)}
                  className="size-10 cursor-pointer text-muted transition-colors duration-300 hover:text-text"
                >
                  <use className="size-10" href="/img/icons.svg#menu"></use>
                </svg>

                {showOptionMenu && (
                  <Suspense fallback={null}>
                    <OptionMenu />
                  </Suspense>
                )}
              </div>

              {activeTabId !== "chatroom" && (
                <div className="flex items-center w-[calc(100%-56px)] bg-surface-secondary rounded-3xl">
                  <svg className="size-7 ml-3">
                    <use className="size-7" href="/img/icons.svg#search-rounded"></use>
                  </svg>
                  <input type="text" className="py-3 px-3 outline-none grow" placeholder="Search" />
                </div>
              )}
            </>
          ) : activeTabId === "contacts" ? (
            <div className="flex flex-1 items-center bg-surface-secondary rounded-3xl">
              <svg className="size-7 ml-3">
                <use href="/img/icons.svg#search-rounded"></use>
              </svg>
              <input type="text" className="py-3 px-3 outline-none grow" placeholder="Search" />
            </div>
          ) : null}
        </div>
      </div>

      <div className="grow overflow-hidden h-full">
        <CreateContactContext.Provider value={openCreateContact}>
          <Tabs />
        </CreateContactContext.Provider>
      </div>

      {activeTabId !== "chatroom" &&
        ((activeTabId === "conversations" && conversations.length !== 0) ||
          (activeTabId === "contacts" && contacts.length !== 0)) && (
          <BaseButton
            className="btn__action absolute right-5 bottom-5 flex items-center justify-center shadow"
            paddingX="0"
            paddingY="0"
            variant="main"
            rounded="rounded-full"
            emitOnClick={() => {
              if (activeTabId === "conversations") {
                dispatch(pushTab("contacts"));
              } else if (activeTabId === "contacts") {
                setCreateContactModalIsOpen(true);
              }
            }}
          >
            {activeTabId === "conversations" ? (
              <svg className="size-5">
                <use href="/img/icons.svg#user-add"></use>
              </svg>
            ) : (
              <span className="text-3xl">+</span>
            )}
          </BaseButton>
        )}

      <BaseModal
        isOpen={createContactModalIsOpen}
        onClose={() => setCreateContactModalIsOpen(false)}
        title="New Contact"
        size="md"
      >
        <CreateContactForm handleClose={() => setCreateContactModalIsOpen(false)} />
      </BaseModal>
    </div>
  );
}

export default MainSideBar;
