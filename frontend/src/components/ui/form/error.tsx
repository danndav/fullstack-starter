export type ErrorProps = {
  id?: string;
  errorMessage?: string | null;
};

export const Error = ({ id, errorMessage }: ErrorProps) => {
  if (!errorMessage) return null;

  return (
    <p id={id} role="alert" className="text-sm font-medium text-destructive">
      {errorMessage}
    </p>
  );
};
