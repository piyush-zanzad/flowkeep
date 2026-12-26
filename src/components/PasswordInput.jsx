import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  disabled,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full rounded-xl border-2 border-[#13172b] bg-white py-2.5 pl-3.5 pr-11 text-sm font-medium text-[#13172b] placeholder-slate-400 focus:bg-[#cffafe]/40 focus:outline-none disabled:opacity-60 dark:border-[#2e3866] dark:bg-[#13172b] dark:text-[#fbf5e8] dark:focus:border-[#22d3ee]"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        disabled={disabled}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#262c47] transition hover:bg-[#efe3ca] hover:text-[#13172b] disabled:opacity-50 dark:text-[#c4b5fd] dark:hover:bg-[#262c47] dark:hover:text-[#fbf5e8]"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}
