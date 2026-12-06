import { lazy, Suspense, useCallback, useEffect, useState, useRef, useLayoutEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { Conversation } from "../../services/conversation/conversation.type";
import {
  createConversation,
  getConversationBycontactId,
} from "../../services/conversation/conversation.api";
import { useMessage } from "../../features/message/useMessage";
import { Message } from "../../services/message/message.type";
import TextInputModel from "./TextInputModel";
import { getUserByID } from "../../services/user/user.api";
import { User } from "../../services/user/user.type";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../store";
import { useConversations } from "../../features/conversation/useConversation";
import BaseButton from "../base/BaseButton";
import { popTab } from "../../features/tab/tabSlice";
import { useMediaQuery } from "../../features/media/useMediaQuery";
const BaseMenu = lazy(() => import("../base/menu/BaseMenu"));
const ConfirmModal = lazy(() => import("../base/modal/ConfirmModal"));

function ChatRoom() {
  const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
  const { contactId } = useParams();
  const [contact, setContact] = useState<User>();
  const [conversation, setConversation] = useState<Conversation>();
  const currentUserId = useAppSelector((state) => state?.user?.id);
  const [conversationContactId, setConversationContactId] = useState<string | null>(null);
  const { joinToConversation, leaveConversation, getConversations, createConversation } =
    useConversations();
  const isSocketConnected = useAppSelector((state) => state.socket.connected);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const activeTabId = useSelector((state: RootState) => state.tab.activeTabId);
  const messageContainerRef = useRef<HTMLDivElement>(null);
  const initialScrollConversationIdRef = useRef<string | null>(null);
  const [showScrollBottomButton, setShowScrollBottomButton] = useState(false);
  const [menu, setMenu] = useState<{ message: Message; x: number; y: number } | null>(null);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [deletingMessage, setDeletingMessage] = useState<Message | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const closeMenu = useCallback(() => setMenu(null), []);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const {
    messages,
    loading: isMessagesLoading,
    fetchStatus,
    fetchError: messagesError,
    getMessages,
    getOlderMessages,
    hasMore,
    olderMessagesStatus,
    sendMessage,
    updateMessage,
    removeMessage,
  } = useMessage(conversation?._id, currentUserId);
  const prevMessagesLengthRef = useRef(messages.length);
  const pendingOlderScrollRef = useRef<{
    scrollHeight: number;
    scrollTop: number;
    oldestMessageId: string;
  } | null>(null);
  const shouldScrollToBottomRef = useRef(false);
  const prevLastMessageIdRef = useRef<string | undefined>(messages[messages.length - 1]?._id);
  //TODO return to '/' path if contact or conversation doesnt exist

  //Fetch conversation and join to that
  useEffect(() => {
    setConversation(undefined);
    setConversationContactId(null);

    let isMounted = true;

    const handleFetchData = async () => {
      try {
        const { data } = await getConversationBycontactId(contactId!);

        if (isMounted) {
          setConversation(data);
          setConversationContactId(contactId!);
        }
      } catch (error) {
        console.error(error);
      }
    };

    if (contactId) {
      handleFetchData();
    }

    return () => {
      isMounted = false;
    };
  }, [contactId]);

  //Join to conversation
  useEffect(() => {
    const conversationId = conversation?._id;
    if (!isSocketConnected || !conversationId) {
      return;
    }

    // Join room
    joinToConversation(conversation._id);

    return () => {
      leaveConversation(conversationId);
    };
  }, [isSocketConnected, conversation?._id, joinToConversation, leaveConversation]);

  //Fetch contact profile - the contact actucally is as user in system
  useEffect(() => {
    let isMounted = true;
    const fetchContact = async () => {
      try {
        if (contactId) {
          const { data } = await getUserByID(contactId);
          if (isMounted) setContact(data?.user);
        }
      } catch (err) {
        console.error("Failed to load contact", err);
      }
    };
    fetchContact();

    return () => {
      isMounted = false;
    };
  }, [contactId]);

  //Fetch messages once conversation is loaded
  useEffect(() => {
    // No contact or conversation
    if (!contactId || !conversation?._id) return;

    // Prevent fetching messages from the previous conversation
    if (conversationContactId !== contactId) return;
    getMessages(false, conversation._id, 20);
  }, [contactId, conversation?._id, conversationContactId, getMessages]);

  // Initial scroll to bottom when messages are first loaded for a conversation
  useLayoutEffect(() => {
    const container = messageContainerRef.current;
    const conversationId = conversation?._id;

    if (!container || !conversationId || isMessagesLoading) return;
    if (fetchStatus !== "succeeded") return;
    if (initialScrollConversationIdRef.current === conversationId) return;

    container.scrollTop = container.scrollHeight;
    initialScrollConversationIdRef.current = conversationId;
  }, [conversation?._id, isMessagesLoading, fetchStatus]);

  // Handle scroll position preservation when older messages are prepended
  useLayoutEffect(() => {
    const container = messageContainerRef.current;
    const pending = pendingOlderScrollRef.current;

    if (!container || !pending) return;

    const heightDifference = container.scrollHeight - pending.scrollHeight;

    container.scrollTop = pending.scrollTop + heightDifference;

    // Important: older messages are not new messages.
    // Prevent the next effect from scrolling to the bottom.
    prevMessagesLengthRef.current = messages.length;

    pendingOlderScrollRef.current = null;
  }, [messages]);

  // Handle user sending a message OR incoming messages

  useLayoutEffect(() => {
    const container = messageContainerRef.current;
    if (!container) return;

    const lastMessage = messages[messages.length - 1];
    const previousLastId = prevLastMessageIdRef.current;

    prevLastMessageIdRef.current = lastMessage?._id;

    // If the last message hasn't changed, this was likely
    // a prepend of older messages, not a new message.
    if (!lastMessage || lastMessage._id === previousLastId) {
      return;
    }

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    const isNearBottom = distanceFromBottom < 150;
    const isMyMessage = lastMessage.sender === currentUserId;

    if (shouldScrollToBottomRef.current || isMyMessage || isNearBottom) {
      scrollToBottom(shouldScrollToBottomRef.current ? "smooth" : "auto");
      shouldScrollToBottomRef.current = false;
    } else {
      setShowScrollBottomButton(true);
    }
  }, [messages, currentUserId]);

  useLayoutEffect(() => {
    const container = messageContainerRef.current;
    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    if (distanceFromBottom < 150) {
      container.scrollTop = container.scrollHeight;
    }
  }, [editingMessage]);

  // Scroll handler for pagination (fetching older messages when scrolled to top)
  const handleMessagesScroll = () => {
    const container = messageContainerRef.current;
    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    // Show button if scrolled up more than 150px from the bottom
    setShowScrollBottomButton(distanceFromBottom > 750);

    // 1. Check for fetching older messages when at the top
    if (
      container.scrollTop < 50 &&
      hasMore &&
      olderMessagesStatus !== "loading" &&
      pendingOlderScrollRef.current === null
    ) {
      const oldestMessage = messages[0];
      if (!oldestMessage) return;

      pendingOlderScrollRef.current = {
        scrollHeight: container.scrollHeight,
        scrollTop: container.scrollTop,
        oldestMessageId: oldestMessage._id,
      };

      getOlderMessages(oldestMessage._id);
    }
  };

  //Send message
  async function handleSendMessage(input: string) {
    if (!input.trim()) return;

    shouldScrollToBottomRef.current = true;
    if (editingMessage) {
      try {
        await updateMessage(editingMessage._id, input, conversation?._id);
        setEditingMessage(null);
      } catch (error) {
        console.error("Failed to edit message:", error);
      }
      return;
    }
    try {
      let cId = conversation?._id;
      // check if conversation exist
      if (!conversation?._id) {
        // const { data } = await createConversation(contactId!);
        //TODO return main info of contact in create conversation's response
        const res = await createConversation(contactId!);
        setConversation(res);
        cId = res._id;
        //Jonin to conversation with ws
        joinToConversation(res._id);
      }
      sendMessage(input, {
        conversationId: cId,
        currentUserId: currentUserId,
      });
    } catch (error) {
      console.error("Error sending message:", error);
    }
  }

  function handleBackButton(): void {
    dispatch(popTab());
    if (activeTabId === "chatroom") {
      navigate("/");
    }
  }
  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    const container = messageContainerRef.current;
    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior,
    });
    setShowScrollBottomButton(false);
  };

  function openMenu(e: React.MouseEvent, message: Message) {
    if (message.sender !== currentUserId) return;
    e.preventDefault();
    setMenu({ message, x: e.clientX, y: e.clientY });
  }

  function handleDelete(message: Message) {
    setDeletingMessage(message);
  }

  async function handleConfirmDelete() {
    if (!deletingMessage) return;
    setIsDeleting(true);

    try {
      await removeMessage(deletingMessage._id, conversation?._id);
      setDeletingMessage(null);
    } catch (error) {
      console.error("Failed to delete message:", error);
    } finally {
      setIsDeleting(false);
    }
  }

  function handleStartEdit(message: Message) {
    setEditingMessage(message);
  }

  return (
    <div className="flex flex-col justify-between h-full py-5 px-2 md:px-24 relative">
      {/* Top Bar */}
      <div className="flex items-center gap-x-2">
        <BaseButton
          className="md:hidden size-10 flex items-center justify-center text-muted transition-colors duration-300 bg-surface-secondary hover:bg-surface"
          paddingX="0"
          paddingY="0"
          variant="none"
          rounded="rounded-full"
          emitOnClick={handleBackButton}
        >
          <svg className="size-6">
            <use href="/img/icons.svg#arrow-back"></use>
          </svg>
        </BaseButton>
        <div className="flex items-center justify-between grow px-5 py-2 rounded-4xl bg-surface text-text">
          <div className="flex gap-x-4 items-center">
            <div className="size-12 rounded-full bg-surface-secondary flex items-center justify-center font-bold">
              {contact?.name?.[0] ?? "U"}
            </div>
            <div className="flex flex-col gap-y-1">
              <span className="font-semibold">{contact?.name ?? "Loading..."}</span>
              <span className="text-xs text-muted">Online</span>
            </div>
          </div>

          <div className="flex gap-x-4">
            <svg className="size-7 text-muted hover:text-text transition-all duration-300 cursor-pointer">
              <use href="/img/icons.svg#search-rounded"></use>
            </svg>
          </div>
        </div>
      </div>
      <div className="flex flex-col h-full overflow-hidden">
        {/* Messages Area */}
        <div
          ref={messageContainerRef}
          onScroll={handleMessagesScroll}
          className="grow min-h-0 overflow-y-auto py-4 flex flex-col gap-y-2 px-5 [scrollbar-gutter:stable]"
        >
          <div className="mt-auto" />

          {isMessagesLoading && messages.length === 0 && (
            <div className="text-center text-muted py-4">Loading messages...</div>
          )}

          {olderMessagesStatus === "loading" && (
            <div className="text-center text-muted py-2">Loading older messages...</div>
          )}

          {messagesError && <div className="text-center text-red-500 py-2">{messagesError}</div>}

          {!isMessagesLoading && messages.length === 0 && (
            <div className="text-center text-muted m-auto">
              No messages yet. Send a message to start!
            </div>
          )}

          {/* Message bubbles */}
          {messages.map((message) => {
            const isMe = message.sender === currentUserId;
            const isEdited =
              !!message.updatedAt &&
              new Date(message.updatedAt).getTime() - new Date(message.createdAt).getTime() > 1000;
            return (
              <div
                key={message._id}
                onClick={(e) => !isDesktop && openMenu(e, message)}
                onContextMenu={(e) => isDesktop && openMenu(e, message)}
                className={` relative max-w-[75%] px-4 py-2 rounded-2xl cursor-pointer ${
                  isMe
                    ? "self-end bg-message-outgoing text-text rounded-br-none"
                    : "self-start bg-message-incoming text-text rounded-bl-none"
                } ${message.pending ? "opacity-60" : "opacity-100"}`}
              >
                <p className="text-sm">{message.content}</p>
                <span className="text-[10px] text-muted block text-right mt-1">
                  {isEdited && "edited "}
                  {message.createdAt
                    ? new Date(message.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "sending..."}
                </span>
              </div>
            );
          })}
        </div>

        {/* Scroll to Bottom */}
        {showScrollBottomButton && (
          <button
            onClick={() => scrollToBottom("smooth")}
            className="absolute bottom-44 right-12 md:right-32 z-10 size-12 md:size-14 bg-surface hover:bg-primary text-muted hover:text-white rounded-full shadow-md flex items-center justify-center transition-colors duration-300 cursor-pointer"
            title="Scroll to bottom"
          >
            <svg className="size-8">
              <use href="/img/icons.svg#telegram-scroll-down"></use>
            </svg>
          </button>
        )}

        {/* Input Field */}
        <div className="mx-auto w-full pb-4">
          {editingMessage && (
            <div className=" flex items-center justify-between px-4 py-2 mb-1 text-sm text-text bg-surface rounded-2xl ml-2 w-[calc(100%-76px)]">
              <span className="truncate">Editing message</span>
              <BaseButton
                className="size-7 shrink-0 flex items-center justify-center text-muted hover:text-text bg-surface-secondary"
                variant="none"
                rounded="rounded-full"
                paddingX="0"
                paddingY="0"
                emitOnClick={() => setEditingMessage(null)}
              >
                ✕
              </BaseButton>
            </div>
          )}
          <TextInputModel
            classes="w-[calc(100%-64px)] py-2"
            emitValue={handleSendMessage}
            editValue={editingMessage?.content ?? ""}
            onCancel={() => setEditingMessage(null)}
          />
        </div>
      </div>
      {menu && (
        <Suspense fallback={null}>
          <BaseMenu
            position={{ x: menu?.x, y: menu.y }}
            onClose={closeMenu}
            backdrop={false}
            items={[
              { label: "Edit", onClick: () => handleStartEdit(menu.message) },
              { label: "Delete", onClick: () => handleDelete(menu.message), danger: true },
            ]}
          ></BaseMenu>
        </Suspense>
      )}

      {deletingMessage && (
        <Suspense fallback={null}>
          <ConfirmModal
            isOpen
            message="Are you sure you want to delete this message?"
            isLoading={isDeleting}
            onConfirm={handleConfirmDelete}
            onClose={() => setDeletingMessage(null)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default ChatRoom;
