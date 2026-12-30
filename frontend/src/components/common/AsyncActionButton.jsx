import { Check, LoaderCircle, X } from "lucide-react";

const AsyncActionButton = ({
  status = "idle",
  idleLabel,
  loadingLabel,
  successLabel = "Done",
  errorLabel = "Try again",
  className = "",
  disabled = false,
  children,
  ...buttonProps
}) => {
  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError = status === "error";

  const stateClass = isSuccess
    ? "bg-emerald-600 hover:bg-emerald-600"
    : isError
      ? "bg-red-600 hover:bg-red-600"
      : "";

  return (
    <button
      {...buttonProps}
      disabled={disabled || isLoading}
      className={`${className} ${stateClass} ${
        isSuccess || isError ? "text-white" : ""
      }`}
    >
      {isLoading && <LoaderCircle size={17} className="animate-spin" />}
      {isSuccess && <Check size={17} />}
      {isError && <X size={17} />}

      {isLoading
        ? loadingLabel || idleLabel
        : isSuccess
          ? successLabel
          : isError
            ? errorLabel
            : children || idleLabel}
    </button>
  );
};

export default AsyncActionButton;
