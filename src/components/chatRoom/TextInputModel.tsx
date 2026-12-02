import { KeyboardEvent, useEffect, useState, lazy, Suspense, useRef, useCallback } from "react";
import BaseInput from "../base/BaseInput";
import BaseButton from "../base/BaseButton";
import type { EmojiClickData } from "emoji-picker-react";
import { useOutsideClick } from "../../features/hooks/useOutsideClick";
const EmojiPicker = lazy(() => import("emoji-picker-react"));
import BaseLoading from "../base/BaseLoading";

function TextInputModel(props: {
  emitValue: (val: string) => void;
  classes?: string;
  editValue?: string;
  onCancel?: () => void;
}) {
  const { emitValue, classes = "", editValue = "", onCancel } = props;
  const [model, updateModel] = useState<string>("");
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  function sendMessage(): void {
    const message = model.trim();
    if (!message) return;

    emitValue(message);
    updateModel("");
    setEmojiPickerOpen(false);
  }

  useEffect(() => {
    updateModel(editValue);
  }, [editValue]);
  function handleKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === "Enter") sendMessage();
    if (e.key === "Escape") onCancel?.();
  }
  const handleEmojiSelect = useCallback((emojiData: EmojiClickData) => {
    updateModel((current) => current + emojiData.emoji);
  }, []);
  const closeEmojiPicker = useCallback(() => {
    setEmojiPickerOpen(false);
  }, []);
  useOutsideClick(emojiPickerRef, closeEmojiPicker);

  return (
    <div className="text-input-model flex items-center gap-x-2 mb-7">
      <div
        className={`rounded-3xl rounded-br-none px-4 py-0 flex items-center gap-x-1 bg-surface ${classes}`}
      >
        <div ref={emojiPickerRef} className="relative">
          <BaseButton
            type="button"
            variant="none"
            aria-label="Open emoji picker"
            aria-expanded={emojiPickerOpen}
            emitOnClick={() => setEmojiPickerOpen((open) => !open)}
            className={`size-6 ${emojiPickerOpen ? "text-muted" : "text-muted hover:text-primary"}`}
            paddingX="px-0"
            paddingY="py-0"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-6 text-current"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
            >
              <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10s-4.477 10-10 10" />
              <path d="M16.5 14.5s-1.5 2-4.5 2s-4.5-2-4.5-2" />
              <path
                fill="currentColor"
                stroke="none"
                d="M15.5 9a.5.5 0 1 1 0-1a.5.5 0 0 1 0 1m-7 0a.5.5 0 1 1 0-1a.5.5 0 0 1 0 1"
              />
            </svg>
          </BaseButton>

          {emojiPickerOpen && (
            <div
              className="absolute bottom-12 left-0 z-50 max-[400px]:w-[calc(100vw-90px)]
              "
            >
              <Suspense fallback={<BaseLoading />}>
                <EmojiPicker
                  onEmojiClick={handleEmojiSelect}
                  width="100%"
                  className="messenger-emoji-picker"
                  colorScheme="auto"
                  cssLayer="epr"
                />
              </Suspense>
            </div>
          )}
        </div>
        {/* <input type="text" onInput={(e) => } className="grow border-none outline-none py-2 m-2 pl-2" placeholder="Message" /> */}
        <BaseInput
          onKeyDown={handleKeyDown}
          model={model}
          updateModel={(val: string) => updateModel(val)}
          className="text-input-model__input"
        />
        <svg className="size-6 cursor-pointer text-muted hover:text-primary transition duration-300">
          <use className="size-6" href="/img/icons.svg#attachment-light"></use>
        </svg>
      </div>
      <BaseButton
        disabled={model ? false : true}
        emitOnClick={sendMessage}
        type="button"
        className="size-14 bg-primary text-white hover:bg-primary transition-colors duration-300 disabled:opacity-70 disabled:hover:bg-primary disabled:text-white flex items-center justify-center pr-1"
        rounded="rounded-full"
        paddingX="px-2"
      >
        <svg className="size-7">
          <use className="size-7" href="/img/icons.svg#fluent-send"></use>
        </svg>
      </BaseButton>
    </div>
  );
}
export default TextInputModel;
