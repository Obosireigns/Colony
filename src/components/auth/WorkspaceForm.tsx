"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { UploadIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";
import { addWorkspace, getAccount, WORKSPACE_LENGTH } from "@/lib/account-store";
import { smallPicture } from "@/lib/small-picture";
import { SubmitButton } from "./SubmitButton";
import { useSubmit } from "./use-submit";

interface Picture {
  name: string;
  /** An address that only this browser tab can open. */
  url: string;
}

/** Name the workspace and, if you like, give it a logo. */
export function WorkspaceForm() {
  /* Read when the form is sent, so a name that was typed before the page was
     ready counts too. */
  const router = useRouter();
  const nameRef = useRef<HTMLInputElement>(null);
  const [nameError, setNameError] = useState<string>();
  const [logo, setLogo] = useState<Picture | null>(null);
  const { isBusy, handleSubmit } = useSubmit(() => {
    setNameError(undefined);
    if (nameRef.current) nameRef.current.value = "";
    setLogo(null);
  });

  /* A workspace belongs to somebody. */
  useEffect(() => {
    if (!getAccount()) router.replace("/signin");
  }, [router]);

  async function work() {
    const name = nameRef.current?.value.trim();
    if (!name) {
      setNameError("Give your workspace a name.");
      nameRef.current?.focus();
      return null;
    }
    addWorkspace(name, logo ? await smallPicture(logo.url) : undefined);
    return "/app/dashboard";
  }

  return (
    <form
      noValidate
      onSubmit={(event: FormEvent) => handleSubmit(event, work)}
      className="mt-4 flex flex-col gap-4"
    >
      <Input
        label="Workspace name"
        placeholder="Acme Studio"
        autoComplete="off"
        maxLength={WORKSPACE_LENGTH}
        ref={nameRef}
        error={nameError}
        onChange={() => setNameError(undefined)}
      />
      <LogoPicker logo={logo} onChange={setLogo} />
      <SubmitButton
        isBusy={isBusy}
        label="Create workspace"
        busyLabel="Setting up your workspace"
      />
    </form>
  );
}

function LogoPicker({
  logo,
  onChange,
}: {
  logo: Picture | null;
  onChange: (logo: Picture | null) => void;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");

  /* Frees the memory of a picture that is no longer used. */
  useEffect(() => {
    if (logo) return () => URL.revokeObjectURL(logo.url);
  }, [logo]);

  async function choose(file: File | undefined) {
    if (!file) return;
    try {
      /* Opening it is the only way to know that it really is a picture. */
      (await createImageBitmap(file)).close();
      setError("");
      onChange({ name: file.name, url: URL.createObjectURL(file) });
    } catch {
      setError("That file can’t be shown as a picture. Try a PNG or JPG.");
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="type-sm">
        Workspace logo <span className="text-text-secondary">(optional)</span>
      </label>
      <div className="relative flex min-h-31 items-center justify-center rounded-md border border-dashed border-border-strong bg-surface-2 p-4 transition-colors duration-200 ease-out hover:border-text-tertiary has-[input:focus-visible]:border-primary-400">
        {/* The real control lies over the box, so all of it can be clicked. */}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-describedby={`${id}-hint`}
          onChange={(event) => {
            void choose(event.target.files?.[0]);
            /* So the same file can be chosen again after removing it. */
            event.target.value = "";
          }}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
        {logo ? (
          <div className="pointer-events-none flex w-full items-center gap-4">
            <Avatar name={logo.name} src={logo.url} size="xl" decorative />
            <p
              id={`${id}-hint`}
              className="type-sm min-w-0 flex-1 truncate text-text-secondary"
            >
              {logo.name}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onChange(null);
                inputRef.current?.focus();
              }}
              className="pointer-events-auto relative"
            >
              Remove
            </Button>
          </div>
        ) : (
          <div className="pointer-events-none flex flex-col items-center text-center text-text-secondary">
            <UploadIcon />
            <span aria-hidden className="type-sm mt-2 text-text-primary">
              Choose a picture
            </span>
            <span id={`${id}-hint`} className="type-xs">
              PNG, JPG or WebP. It stays on your device.
            </span>
          </div>
        )}
      </div>
      <p role="alert" className="type-sm text-danger-300 empty:hidden">
        {error}
      </p>
    </div>
  );
}
