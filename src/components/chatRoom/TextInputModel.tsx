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
  const editorRef = useRef<HTMLParagraphElement>(null);
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  function sendMessage() {
    const editor = editorRef.current;
    if (!editor) return;

    const message = editor.innerText.trim();
    if (!message) return;

    emitValue(message);
    editor.textContent = "";
    updateModel("");
    setEmojiPickerOpen(false);
  }

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.textContent = editValue;
    }
    updateModel(editValue);
  }, [editValue]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Escape") {
      if (emojiPickerOpen) setEmojiPickerOpen(false);
      else onCancel?.();
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!event.repeat) sendMessage();
    }
  }
  const handleEmojiSelect = useCallback((emojiData: EmojiClickData) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.append(document.createTextNode(emojiData.emoji));
    updateModel(editor.innerText);

    editor.focus();
    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }, []);

  const closeEmojiPicker = useCallback(() => {
    setEmojiPickerOpen(false);
  }, []);
  useOutsideClick(emojiPickerRef, closeEmojiPicker);

  return (
    <div className=" px-2 relative flex items-center gap-x-2 mb-7">
      <div
        className={`relative rounded-3xl rounded-br-none px-4 py-0 flex items-center gap-x-1 bg-surface ${classes}`}
      >
        <div ref={emojiPickerRef}>
          <BaseButton
            type="button"
            variant="none"
            aria-label="Open emoji picker"
            aria-expanded={emojiPickerOpen}
            emitOnClick={() => setEmojiPickerOpen((open) => !open)}
            className={`size-6 absolute left-4 bottom-5 ${emojiPickerOpen ? "text-muted" : "text-muted hover:text-primary"}`}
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
        {/* <BaseInput
          onKeyDown={handleKeyDown}
          model={model}
          updateModel={(val: string) => updateModel(val)}
          className="text-input-model__input"
        /> */}
        <p
          ref={editorRef}
          contentEditable="plaintext-only"
          role="textbox"
          aria-label="Message"
          aria-multiline={true}
          onInput={(event) => updateModel(event.currentTarget.innerText)}
          onKeyDown={handleKeyDown}
          className="min-w-0 max-w-[calc(100%-54px)] mx-auto flex-1 max-h-36 overflow-y-auto whitespace-pre-wrap
             [overflow-wrap:anywhere] px-2 py-5 focus-visible:outline-none focus-visible:outline-primary"
        ></p>
        <svg className="size-6 cursor-pointer text-muted hover:text-primary transition duration-300 absolute bottom-5 right-4">
          <use className="size-6" href="/img/icons.svg#attachment-light"></use>
        </svg>
      </div>
      <BaseButton
        disabled={model ? false : true}
        emitOnClick={sendMessage}
        type="button"
        className="size-14 bg-primary text-white hover:bg-primary transition-colors duration-300 disabled:opacity-70 disabled:hover:bg-primary disabled:text-white flex items-center justify-center pr-1 absolute right-0 bottom-0"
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
