import { isPasswordStrong, passwordRequirements } from "../utils/passwordStrength";

const PasswordStrength = ({ password, darkMode = false }) => {
  const isStrong = isPasswordStrong(password);

  return (
    <div
      id="password-strength"
      aria-label="Password requirements"
      className={`mt-1 text-xs ${darkMode ? "text-slate-300" : "text-gray-600"}`}
    >
      <p
        role="status"
        aria-live="polite"
        className={`mb-1 font-medium ${isStrong ? "text-green-600" : darkMode ? "text-slate-300" : "text-gray-600"}`}
      >
        {isStrong ? "Password is strong" : "Password requirements"}
      </p>
      <ul className="flex flex-wrap gap-x-3 gap-y-1">
        {passwordRequirements.map(({ label, test }) => {
          const isMet = test(password);

          return (
            <li
              key={label}
              className={`whitespace-nowrap ${isMet ? "text-green-600" : darkMode ? "text-slate-400" : "text-gray-500"}`}
            >
              <span aria-hidden="true">{isMet ? "✓ " : "○ "}</span>
              {label}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PasswordStrength;
