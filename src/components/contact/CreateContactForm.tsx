import { useRef, useState, FormEvent } from "react";
import { useOutsideClick } from "../../features/hooks/useOutsideClick";
import BaseButton from "../base/BaseButton";
import TextFieldV2 from "../fields/TextFieldV2";
import { ApiError } from "../../features/api/apiClient.type";
import { useContacts } from "../../features/contact/useContacts";

function CreateContactForm(props: { handleClose: () => void }) {
  const { handleClose } = props;
  const formModel = useRef(null);
  useOutsideClick(formModel, () => handleClose());
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string | null>(null);
  const { createContact } = useContacts();

  async function handleCreateContact(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErrors(null);
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") ?? "");
    const email = String(formData.get("email") ?? "");

    try {
      await createContact({ name, email });
      handleClose();
    } catch (err) {
      const apiError = err as ApiError;
      setErrors(apiError.message);
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="create-form">
      <div className="create-form__container">
        <form
          onSubmit={handleCreateContact}
          className={` flex flex-col gap-y-7
                `}
          ref={formModel}
        >
          <div className="create-form__body flex flex-col gap-y-5">
            <div className="flex gap-x-2">
              <TextFieldV2 label="name" name="name" className="w-full" />
            </div>
            <div className="flex gap-x-2">
              <TextFieldV2 label="email" name="email" type="email" className="w-full" required />
            </div>
          </div>
          {errors && <div className="text-red-500 text-sm text-center">{errors}</div>}
          <div className="create-form__footer flex gap-x-5 justify-around">
            <BaseButton type="submit" isLoading={loading} className="w-1/2 max-md:px-5">
              DONE
            </BaseButton>
            <BaseButton emitOnClick={handleClose} variant="outline" className="w-1/2 max-md:px-5">
              CANCEL
            </BaseButton>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateContactForm;
